from typing import Any, Dict, List, Iterable, Tuple, Set
from flask import Flask, render_template, request, Response, stream_with_context, jsonify
from flask_cors import CORS
from zk import ZK
from datetime import datetime
import json
import time
import os
from database import Database


app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": ["http://127.0.0.1:5173", "http://localhost:5173"]}})

# Veritabanı instance
db = Database()


def fetch_device_data(host: str, port: int = 4370, timeout: int = 5) -> Dict[str, List[Dict[str, Any]]]:
    zk = ZK(host, port=port, timeout=timeout, password=0, force_udp=False, ommit_ping=False)
    conn = None
    users_list: List[Dict[str, Any]] = []
    attendances_list: List[Dict[str, Any]] = []
    try:
        conn = zk.connect()

        for user in conn.get_users():
            users_list.append({
                "user_id": user.user_id,
                "name": user.name,
                "privilege": user.privilege,
            })

        for att in conn.get_attendance():
            attendances_list.append({
                "user_id": getattr(att, "user_id", None),
                "timestamp": getattr(att, "timestamp", None),
                "status": getattr(att, "status", None),
            })

        # Cihaz saatini opsiyonel senkronize et (istek parametresi ile)
        sync = request.args.get("sync_time") == "1"
        if sync:
            conn.set_time(datetime.now())

    finally:
        if conn:
            try:
                conn.disconnect()
            except Exception:
                pass

    return {"users": users_list, "attendances": attendances_list}


@app.get("/")
def index():
    host = request.args.get("host", "192.168.1.150")
    port = int(request.args.get("port", "4370"))

    error_message = None
    data: Dict[str, List[Dict[str, Any]]] = {"users": [], "attendances": []}
    try:
        data = fetch_device_data(host, port=port)
    except Exception as exc:
        error_message = str(exc)

    return render_template("index.html", host=host, port=port, data=data, error_message=error_message)


def _stream_attendance(host: str, port: int, poll_interval_sec: float = 2.0) -> Iterable[str]:
    zk = ZK(host, port=port, timeout=5, password=0, force_udp=False, ommit_ping=False)
    conn = None
    seen: Set[Tuple[Any, Any]] = set()
    last_heartbeat = time.time()
    try:
        conn = zk.connect()
        while True:
            try:
                records = conn.get_attendance()
            except Exception as exc:
                yield f"event: error\n" f"data: {json.dumps({'error': str(exc)})}\n\n"
                time.sleep(poll_interval_sec)
                continue

            new_items = []
            for att in records:
                key = (getattr(att, "user_id", None), getattr(att, "timestamp", None))
                if key not in seen:
                    seen.add(key)
                    user_id = getattr(att, "user_id", None)
                    timestamp = getattr(att, "timestamp", None)
                    status = getattr(att, "status", None)
                    
                    item = {
                        "user_id": user_id,
                        "timestamp": timestamp.isoformat() if timestamp else None,
                        "status": status,
                    }
                    
                    # Veritabanına kaydet
                    if user_id and timestamp:
                        try:
                            db.add_attendance(user_id, timestamp.isoformat(), status)
                        except Exception as db_exc:
                            print(f"DB Error: {db_exc}")
                    
                    new_items.append(item)

            for item in new_items:
                yield f"data: {json.dumps(item)}\n\n"

            now = time.time()
            if now - last_heartbeat > 15:
                yield ": keep-alive\n\n"
                last_heartbeat = now

            time.sleep(poll_interval_sec)
    finally:
        if conn:
            try:
                conn.disconnect()
            except Exception:
                pass


@app.get("/api/events")
def api_events():
    host = request.args.get("host", "192.168.1.150")
    port = int(request.args.get("port", "4370"))

    generator = stream_with_context(_stream_attendance(host, port))
    headers = {
        "Cache-Control": "no-cache",
        "Connection": "keep-alive",
        "X-Accel-Buffering": "no",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
    }
    response = Response(generator, mimetype="text/event-stream", headers=headers)
    response.headers["Access-Control-Allow-Origin"] = "*"
    response.headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS"
    response.headers["Access-Control-Allow-Headers"] = "Content-Type"
    return response


@app.route("/api/clear", methods=["POST", "GET"])
def clear_attendance():
    host = request.args.get("host", request.form.get("host", "192.168.1.150"))
    port = int(request.args.get("port", request.form.get("port", "4370")))

    zk = ZK(host, port=port, timeout=5, password=0, force_udp=False, ommit_ping=False)
    conn = None
    try:
        conn = zk.connect()
        # pyzk'de yoklama temizleme için genelde clear_attendance bulunur
        if hasattr(conn, "clear_attendance"):
            conn.clear_attendance()
        else:
            raise RuntimeError("clear_attendance desteği bulunamadı")
        return jsonify({"ok": True}), 200
    except Exception as exc:
        return jsonify({"ok": False, "error": str(exc)}), 500
    finally:
        if conn:
            try:
                conn.disconnect()
            except Exception:
                pass


@app.get("/api/users")
def api_users():
    host = request.args.get("host", "192.168.1.150")
    port = int(request.args.get("port", "4370"))

    zk = ZK(host, port=port, timeout=5, password=0, force_udp=False, ommit_ping=False)
    conn = None
    try:
        conn = zk.connect()
        users = []
        for user in conn.get_users():
            user_data = {
                "user_id": user.user_id,
                "name": user.name,
                "privilege": user.privilege,
            }
            
            # Veritabanından personel bilgisini al
            personnel = db.get_personnel(user.user_id)
            if personnel:
                user_data.update({
                    "hourly_rate": personnel[0].get("hourly_rate", 0),
                    "position": personnel[0].get("position", ""),
                })
            
            users.append(user_data)
        
        # Cihazdan gelen kullanıcıları veritabanına senkronize et
        db.sync_with_device(users)
        
        return jsonify({"users": users}), 200
    except Exception as exc:
        return jsonify({"error": str(exc)}), 500
    finally:
        if conn:
            try:
                conn.disconnect()
            except Exception:
                pass


@app.post("/api/personnel")
def add_personnel():
    """Personel ekle veya güncelle"""
    data = request.json
    user_id = data.get("user_id")
    name = data.get("name")
    hourly_rate = data.get("hourly_rate")
    position = data.get("position", "")
    
    if not user_id or not name or hourly_rate is None:
        return jsonify({"error": "user_id, name ve hourly_rate gerekli"}), 400
    
    try:
        db.add_personnel(user_id, name, hourly_rate, position)
        return jsonify({"ok": True}), 200
    except Exception as exc:
        return jsonify({"error": str(exc)}), 500


@app.get("/api/personnel")
def get_personnel():
    """Personel bilgilerini getir"""
    user_id = request.args.get("user_id")
    
    try:
        if user_id:
            personnel = db.get_personnel(int(user_id))
        else:
            personnel = db.get_personnel()
        
        return jsonify({"personnel": personnel}), 200
    except Exception as exc:
        return jsonify({"error": str(exc)}), 500


@app.get("/api/work-days")
def get_work_days():
    """Çalışma günlerini getir"""
    user_id = request.args.get("user_id")
    start_date = request.args.get("start_date")
    end_date = request.args.get("end_date")
    
    try:
        work_days = db.get_work_days(
            user_id=int(user_id) if user_id else None,
            start_date=start_date,
            end_date=end_date
        )
        return jsonify({"work_days": work_days}), 200
    except Exception as exc:
        return jsonify({"error": str(exc)}), 500


@app.get("/api/monthly-summary")
def get_monthly_summary():
    """Aylık özet rapor"""
    user_id = request.args.get("user_id")
    year = request.args.get("year")
    month = request.args.get("month")
    
    if not user_id or not year or not month:
        return jsonify({"error": "user_id, year ve month gerekli"}), 400
    
    try:
        summary = db.get_monthly_summary(int(user_id), int(year), int(month))
        if summary:
            return jsonify(summary), 200
        else:
            return jsonify({"error": "Personel bulunamadı"}), 404
    except Exception as exc:
        return jsonify({"error": str(exc)}), 500


@app.delete("/api/personnel/<int:user_id>")
def delete_personnel(user_id):
    """Personel sil"""
    try:
        conn = db.get_connection()
        cursor = conn.cursor()
        
        # Personel kaydını sil
        cursor.execute("DELETE FROM personnel WHERE user_id = ?", (user_id,))
        
        if cursor.rowcount == 0:
            conn.close()
            return jsonify({"error": "Personel bulunamadı"}), 404
        
        conn.commit()
        conn.close()
        return jsonify({"ok": True}), 200
    except Exception as exc:
        return jsonify({"error": str(exc)}), 500


if __name__ == "__main__":
    port = int(os.getenv("APP_PORT", "5050"))
    app.run(host="127.0.0.1", port=port, debug=True, use_reloader=False)


