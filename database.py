import sqlite3
from datetime import datetime
from typing import List, Dict, Any, Optional
import os


class Database:
    def __init__(self, db_path: str = "personnel.db"):
        self.db_path = db_path
        self.init_database()

    def get_connection(self):
        return sqlite3.connect(self.db_path)

    def init_database(self):
        """Veritabanı tablolarını oluştur"""
        conn = self.get_connection()
        cursor = conn.cursor()

        # Personel tablosu
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS personnel (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER UNIQUE NOT NULL,
                name TEXT NOT NULL,
                hourly_rate REAL NOT NULL DEFAULT 0.0,
                position TEXT,
                start_date TEXT,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
        """)

        # Yoklama kayıtları tablosu
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS attendance_records (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                timestamp TEXT NOT NULL,
                status INTEGER,
                attendance_type TEXT CHECK(attendance_type IN ('check_in', 'check_out')),
                created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES personnel(user_id)
            )
        """)

        # Çalışma günleri tablosu (günlük özet)
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS work_days (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                work_date TEXT NOT NULL,
                check_in TEXT,
                check_out TEXT,
                total_hours REAL DEFAULT 0.0,
                daily_salary REAL DEFAULT 0.0,
                notes TEXT,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                UNIQUE(user_id, work_date),
                FOREIGN KEY (user_id) REFERENCES personnel(user_id)
            )
        """)

        conn.commit()
        conn.close()

    def add_personnel(self, user_id: int, name: str, hourly_rate: float, position: str = "", start_date: str = None):
        """Yeni personel ekle"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        if start_date is None:
            start_date = datetime.now().strftime("%Y-%m-%d")
        
        try:
            cursor.execute("""
                INSERT INTO personnel (user_id, name, hourly_rate, position, start_date)
                VALUES (?, ?, ?, ?, ?)
            """, (user_id, name, hourly_rate, position, start_date))
            conn.commit()
            return True
        except sqlite3.IntegrityError:
            # Personel zaten varsa güncelle
            cursor.execute("""
                UPDATE personnel 
                SET name = ?, hourly_rate = ?, position = ?
                WHERE user_id = ?
            """, (name, hourly_rate, position, user_id))
            conn.commit()
            return True
        finally:
            conn.close()

    def get_personnel(self, user_id: int = None) -> List[Dict[str, Any]]:
        """Personel bilgilerini getir"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        if user_id:
            cursor.execute("SELECT * FROM personnel WHERE user_id = ?", (user_id,))
        else:
            cursor.execute("SELECT * FROM personnel")
        
        columns = [desc[0] for desc in cursor.description]
        results = []
        for row in cursor.fetchall():
            results.append(dict(zip(columns, row)))
        
        conn.close()
        return results

    def add_attendance(self, user_id: int, timestamp: str, status: int = 0, attendance_type: str = None):
        """Yoklama kaydı ekle ve giriş/çıkış tespiti yap"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        # Bugünün tarihi
        work_date = datetime.fromisoformat(timestamp).strftime("%Y-%m-%d")
        
        # Bugün için son kaydı kontrol et
        cursor.execute("""
            SELECT check_in, check_out FROM work_days 
            WHERE user_id = ? AND work_date = ?
        """, (user_id, work_date))
        
        day_record = cursor.fetchone()
        
        # Otomatik tip tespiti
        if attendance_type is None:
            if day_record is None or day_record[0] is None:
                attendance_type = 'check_in'
            elif day_record[1] is None:
                attendance_type = 'check_out'
            else:
                # Aynı gün içinde 2'den fazla kayıt varsa son kayıt ne ise ona göre
                attendance_type = 'check_in'
        
        # Attendance kaydını ekle
        cursor.execute("""
            INSERT INTO attendance_records (user_id, timestamp, status, attendance_type)
            VALUES (?, ?, ?, ?)
        """, (user_id, timestamp, status, attendance_type))
        
        # Work days kaydını güncelle veya oluştur
        if attendance_type == 'check_in':
            if day_record is None:
                cursor.execute("""
                    INSERT INTO work_days (user_id, work_date, check_in)
                    VALUES (?, ?, ?)
                """, (user_id, work_date, timestamp))
            else:
                cursor.execute("""
                    UPDATE work_days 
                    SET check_in = ?
                    WHERE user_id = ? AND work_date = ?
                """, (timestamp, user_id, work_date))
        else:  # check_out
            if day_record is None:
                cursor.execute("""
                    INSERT INTO work_days (user_id, work_date, check_out)
                    VALUES (?, ?, ?)
                """, (user_id, work_date, timestamp))
            else:
                cursor.execute("""
                    UPDATE work_days 
                    SET check_out = ?
                    WHERE user_id = ? AND work_date = ?
                """, (timestamp, user_id, work_date))
        
        # Çalışma saati ve maaş hesapla
        self._calculate_work_hours(user_id, work_date, cursor)
        
        conn.commit()
        conn.close()

    def _calculate_work_hours(self, user_id: int, work_date: str, cursor):
        """Çalışma saati ve günlük maaşı hesapla"""
        # Giriş ve çıkış saatlerini al
        cursor.execute("""
            SELECT check_in, check_out FROM work_days 
            WHERE user_id = ? AND work_date = ?
        """, (user_id, work_date))
        
        record = cursor.fetchone()
        if not record or not record[0] or not record[1]:
            return
        
        check_in = datetime.fromisoformat(record[0])
        check_out = datetime.fromisoformat(record[1])
        
        # Çalışma saatini hesapla
        work_duration = check_out - check_in
        total_hours = work_duration.total_seconds() / 3600
        
        # Saatlik ücreti al
        cursor.execute("SELECT hourly_rate FROM personnel WHERE user_id = ?", (user_id,))
        hourly_rate_result = cursor.fetchone()
        hourly_rate = hourly_rate_result[0] if hourly_rate_result else 0.0
        
        # Günlük maaşı hesapla
        daily_salary = total_hours * hourly_rate
        
        # Güncelle
        cursor.execute("""
            UPDATE work_days 
            SET total_hours = ?, daily_salary = ?
            WHERE user_id = ? AND work_date = ?
        """, (total_hours, daily_salary, user_id, work_date))

    def get_work_days(self, user_id: int = None, start_date: str = None, end_date: str = None) -> List[Dict[str, Any]]:
        """Çalışma günlerini getir"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        query = """
            SELECT wd.*, p.name, p.hourly_rate, p.position
            FROM work_days wd
            LEFT JOIN personnel p ON wd.user_id = p.user_id
            WHERE 1=1
        """
        params = []
        
        if user_id:
            query += " AND wd.user_id = ?"
            params.append(user_id)
        
        if start_date:
            query += " AND wd.work_date >= ?"
            params.append(start_date)
        
        if end_date:
            query += " AND wd.work_date <= ?"
            params.append(end_date)
        
        query += " ORDER BY wd.work_date DESC, wd.user_id"
        
        cursor.execute(query, params)
        
        columns = [desc[0] for desc in cursor.description]
        results = []
        for row in cursor.fetchall():
            results.append(dict(zip(columns, row)))
        
        conn.close()
        return results

    def get_monthly_summary(self, user_id: int, year: int, month: int) -> Dict[str, Any]:
        """Aylık özet rapor"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        start_date = f"{year}-{month:02d}-01"
        if month == 12:
            end_date = f"{year+1}-01-01"
        else:
            end_date = f"{year}-{month+1:02d}-01"
        
        cursor.execute("""
            SELECT 
                COUNT(*) as work_days,
                SUM(total_hours) as total_hours,
                SUM(daily_salary) as total_salary,
                AVG(total_hours) as avg_hours
            FROM work_days
            WHERE user_id = ? AND work_date >= ? AND work_date < ?
        """, (user_id, start_date, end_date))
        
        result = cursor.fetchone()
        
        # Personel bilgisini al
        cursor.execute("SELECT * FROM personnel WHERE user_id = ?", (user_id,))
        personnel = cursor.fetchone()
        
        conn.close()
        
        if result and personnel:
            return {
                "user_id": user_id,
                "name": personnel[2],
                "position": personnel[4],
                "hourly_rate": personnel[3],
                "year": year,
                "month": month,
                "work_days": result[0] or 0,
                "total_hours": result[1] or 0.0,
                "total_salary": result[2] or 0.0,
                "avg_hours_per_day": result[3] or 0.0
            }
        
        return None

    def sync_with_device(self, users_from_device: List[Dict[str, Any]]):
        """Cihazdan gelen kullanıcıları veritabanına senkronize et"""
        for user in users_from_device:
            user_id = user.get("user_id")
            name = user.get("name", f"User {user_id}")
            
            # Personel kaydı yoksa ekle (varsayılan saatlik ücret: 50 TL)
            personnel = self.get_personnel(user_id)
            if not personnel:
                self.add_personnel(user_id, name, 50.0, "Personel")

