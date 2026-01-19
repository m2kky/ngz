import psycopg2

conn_string = "postgresql://postgres:DoqaXiGuh7PGuTI0@db.odfbgmdszqeopwheakoz.supabase.co:6543/postgres"

try:
    conn = psycopg2.connect(conn_string)
    cur = conn.cursor()
    
    cur.execute("""
        SELECT table_schema, table_name 
        FROM information_schema.tables 
        WHERE table_schema NOT IN ('pg_catalog', 'information_schema')
        ORDER BY table_schema, table_name;
    """)
    
    tables = cur.fetchall()
    
    print(f"\nFound {len(tables)} tables:\n")
    for schema, table in tables:
        print(f"  {schema}.{table}")
    
    cur.close()
    conn.close()
    
except Exception as e:
    print(f"Error: {e}")
