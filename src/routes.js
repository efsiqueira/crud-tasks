import { randomUUID } from "node:crypto"
import { Database } from "./database.js"
import { buildRoutePath } from './utils/build-route-path.js'

const database = new Database()

export const routes = [
  {
    method: 'POST',
    path: buildRoutePath('/tasks'),
    handler: (req, res) => {
      const { title, description } = req.body

      if (!title || !description) {
        return res
          .writeHead(403)
          .end(JSON.stringify({ message: 'Title and description must be informed.' }))
      }

      const task = {
        id: randomUUID(),
        title,
        description
      }

      database.insert('tasks', task)

      return res.writeHead(201).end()
    }
  },
  {
    method: 'PUT',
    path: buildRoutePath('/tasks/:id'),
    handler: (req, res) => {
      const { id } = req.params
      const { title, description } = req.body

      if (!title || !description) {
        return res
          .writeHead(403)
          .end(JSON.stringify({ message: 'Title and description must be informed.' }))
      }

      const updated = database.update('tasks', id, {
        title,
        description
      })

      if (updated) {
        return res.writeHead(204).end()
      }

      return res
        .writeHead(404)
        .end(JSON.stringify({ message: 'Not found' }))
    }
  },
  {
    method: 'GET',
    path: buildRoutePath('/tasks'),
    handler: (req, res) => {
      const { search } = req.query

      const tasks = database.select('tasks', search ? {
        title: search,
        description: search
      } : null)

      return res.end(JSON.stringify(tasks))
    }
  },
  {
    method: 'DELETE',
    path: buildRoutePath('/tasks/:id'),
    handler: (req, res) => {
      const { id } = req.params

      const deleted = database.delete('tasks', id)

      if (deleted) {
        return res.writeHead(204).end()
      }

      return res
        .writeHead(404)
        .end(JSON.stringify({ message: 'Not found' }))
    }
  },
  {
    method: 'PATCH',
    path: buildRoutePath('/tasks/:id/complete'),
    handler: (req, res) => {
      const { id } = req.params

      const task = database.findById('tasks', id)

      if (!task) return res.writeHead(404).end()

      database.update('tasks', id, {
        completedAt: task.completedAt ? null : new Date().toISOString()
      })

      return res.writeHead(204).end()
    }
  }
]