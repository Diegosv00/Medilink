import sql from 'mssql'

const dbConfig: sql.config = {
  server: process.env.DB_HOST || 'host',
  port: parseInt(process.env.DB_PORT || '1433'),
  database: process.env.DB_DATABASE || 'MediLinkDB',
  user: process.env.DB_USER || 'sa',
  password: process.env.DB_PASSWORD || '',
  options: {
    trustServerCertificate: true,
    encrypt: false,
  },
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000,
  },
  connectionTimeout: 30000,
  requestTimeout: 30000,
}

let connectionPool: sql.ConnectionPool | null = null
let connectingPromise: Promise<sql.ConnectionPool> | null = null

export async function getConnectionPool(): Promise<sql.ConnectionPool> {
  try {
    if (connectionPool?.connected) {
      return connectionPool
    }

    if (connectingPromise) {
      return await connectingPromise
    }

    connectingPromise = (async () => {
      if (connectionPool) {
        try {
          await connectionPool.close()
        } catch {
        }
        connectionPool = null
      }

      const pool = new sql.ConnectionPool(dbConfig)
      await pool.connect()

      console.log('[DB] Conectado a SQL Server correctamente')
      connectionPool = pool
      return pool
    })()

    const pool = await connectingPromise
    connectingPromise = null
    return pool
  } catch (error) {
    connectingPromise = null
    connectionPool = null
    console.error('[DB] Connection error:', error)
    throw error
  }
}

export async function closePool(): Promise<void> {
  try {
    if (connectionPool) {
      await connectionPool.close()
      connectionPool = null
    }
  } catch (error) {
    console.error('[DB] Close pool error:', error)
  }
}

export async function queryDB<T = any>(
  queryString: string,
  params?: Record<string, any>
): Promise<T[]> {
  try {
    const pool = await getConnectionPool()
    const request = pool.request()

    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        request.input(key, value)
      })
    }

    const result = await request.query(queryString)
    return result.recordset as T[]
  } catch (error) {
    console.error('[DB] Query error:', error, 'Query:', queryString)
    connectionPool = null
    throw error
  }
}

export async function queryDBSingle<T = any>(
  queryString: string,
  params?: Record<string, any>
): Promise<T | null> {
  const results = await queryDB<T>(queryString, params)
  return results.length > 0 ? results[0] : null
}

export async function executeDB(
  queryString: string,
  params?: Record<string, any>
): Promise<sql.IResult<any>> {
  try {
    const pool = await getConnectionPool()
    const request = pool.request()

    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        request.input(key, value)
      })
    }

    const result = await request.query(queryString)
    return result
  } catch (error) {
    console.error('[DB] Execute error:', error, 'Query:', queryString)
    connectionPool = null
    throw error
  }
}

export async function executeProcedure<T = any>(
  procedureName: string,
  params?: Record<string, any>
): Promise<T[]> {
  try {
    const pool = await getConnectionPool()
    const request = pool.request()

    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        request.input(key, value)
      })
    }

    const result = await request.execute(procedureName)
    return result.recordset as T[]
  } catch (error) {
    console.error('[DB] Procedure error:', error, 'Procedure:', procedureName)
    connectionPool = null
    throw error
  }
}