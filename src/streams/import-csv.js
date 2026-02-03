import fs from 'node:fs'
import { parse } from 'csv-parse'

async function importCSV() {
  const csvPath = new URL('./tasks.csv', import.meta.url)
  const csvStream = fs.createReadStream(csvPath)

  const parser = csvStream.pipe(
    parse({
      columns: true,
      skip_empty_lines: true
    })
  )

  for await (const chunk of parser) {
    console.log('linha:', chunk)
    const { title, description } = chunk

    await fetch('http://localhost:3333/tasks', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        title,
        description
      })
    })
  }
}

importCSV()
