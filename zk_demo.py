from zk import ZK, const
from datetime import datetime


def main() -> None:
    zk = ZK(
        '192.168.1.150',
        port=4370,
        timeout=5,
        password=0,
        force_udp=False,
        ommit_ping=False,
    )

    conn = None
    try:
        conn = zk.connect()
        print("Cihaza bağlandım!")

        # Kullanıcıları listele
        users = conn.get_users()
        for user in users:
            print(f"ID: {user.user_id}, Name: {user.name}, Privilege: {user.privilege}")

        # Logları çek
        attendances = conn.get_attendance()
        for att in attendances:
            print(f"User: {att.user_id}, Time: {att.timestamp}, Status: {att.status}")

        # Cihazın saatini senkronize et
        conn.set_time(datetime.now())

    except Exception as exc:
        print(f"Hata: {exc}")
    finally:
        if conn:
            try:
                conn.disconnect()
            except Exception:
                pass


if __name__ == "__main__":
    main()


