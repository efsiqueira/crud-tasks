import fs from 'node:fs/promises'

const databasePath = new URL('../db.json', import.meta.url)

export class Database {
  #database = {}

  constructor() {
    fs.readFile(databasePath, 'utf-8')
      .then(data => {
        this.#database = JSON.parse(data)
      })
      .catch(() => {
        this.#persist()
      })
  }

  #persist() {
    fs.writeFile(
      databasePath,
      JSON.stringify(this.#database)
    )
  }

  #findIndexById(table, id) {
    return this.#database[table].findIndex(row => row.id === id)
  }

  insert(table, data) {
    const now = new Date().toISOString()

    const record = {
      ...data,
      completedAt: null,
      createdAt: now,
      updatedAt: now,
    }

    if (Array.isArray(this.#database[table])) {
      this.#database[table].push(record)
    } else {
      this.#database[table] = [record]
    }

    this.#persist()

    return record
  }

  update(table, id, data) {
    const rowIndex = this.#findIndexById(table, id)

    if (rowIndex === -1) return false

    const now = new Date().toISOString()
    const row = this.#database[table][rowIndex]

    this.#database[table][rowIndex] = {
      ...row,
      ...data,
      updatedAt: now
    }

    this.#persist()
    return true
  }

  select(table, search) {
    let data = this.#database[table] ?? []

    if (search) {
      data = data.filter(row => {
        return Object.entries(search).some(([key, value]) => {
          return row[key].toLowerCase().includes(value.toLowerCase())
        })
      })
    }

    return data
  }

  delete(table, id) {
    const rowIndex = this.#findIndexById(table, id)

    if (rowIndex === -1) return false

    this.#database[table].splice(rowIndex, 1)
    this.#persist()

    return true
  }

  findById(table, id) {
    return this.#database[table].find(row => row.id === id)
  }
}