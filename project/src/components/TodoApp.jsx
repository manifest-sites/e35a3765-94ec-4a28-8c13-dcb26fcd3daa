import { useState, useEffect } from 'react'
import { Button, Input, List, Checkbox, Typography, Space, Card, Empty, message } from 'antd'
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons'
import { Item } from '../entities/Item'

const { Title } = Typography

function TodoApp() {
  const [todos, setTodos] = useState([])
  const [newTodo, setNewTodo] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadTodos()
  }, [])

  const loadTodos = async () => {
    setLoading(true)
    try {
      const response = await Item.list()
      if (response.success) {
        setTodos(response.data || [])
      }
    } catch (error) {
      message.error('Failed to load todos')
    } finally {
      setLoading(false)
    }
  }

  const addTodo = async () => {
    if (!newTodo.trim()) return

    try {
      const response = await Item.create({
        title: newTodo.trim(),
        completed: false
      })
      
      if (response.success) {
        setTodos(prev => [...prev, response.data])
        setNewTodo('')
        message.success('Todo added successfully')
      }
    } catch (error) {
      message.error('Failed to add todo')
    }
  }

  const toggleTodo = async (id, completed) => {
    try {
      const response = await Item.update(id, { completed: !completed })
      
      if (response.success) {
        setTodos(prev => prev.map(todo => 
          todo._id === id ? { ...todo, completed: !completed } : todo
        ))
        message.success(completed ? 'Todo marked as incomplete' : 'Todo completed!')
      }
    } catch (error) {
      message.error('Failed to update todo')
    }
  }

  const deleteTodo = async (id) => {
    try {
      await Item.delete(id)
      setTodos(prev => prev.filter(todo => todo._id !== id))
      message.success('Todo deleted')
    } catch (error) {
      message.error('Failed to delete todo')
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      addTodo()
    }
  }

  const completedCount = todos.filter(todo => todo.completed).length

  return (
    <div className="max-w-2xl mx-auto p-6">
      <Card className="shadow-lg">
        <div className="text-center mb-6">
          <Title level={1} className="text-blue-600 mb-2">My Todo App</Title>
          <p className="text-gray-600">
            {todos.length === 0 ? 'No todos yet' : `${completedCount} of ${todos.length} completed`}
          </p>
        </div>

        <div className="mb-6">
          <Space.Compact style={{ width: '100%' }}>
            <Input
              placeholder="What needs to be done?"
              value={newTodo}
              onChange={(e) => setNewTodo(e.target.value)}
              onKeyPress={handleKeyPress}
              size="large"
            />
            <Button 
              type="primary" 
              icon={<PlusOutlined />}
              onClick={addTodo}
              size="large"
              disabled={!newTodo.trim()}
            >
              Add
            </Button>
          </Space.Compact>
        </div>

        {todos.length === 0 ? (
          <Empty 
            description="No todos yet. Add one above to get started!"
            className="my-8"
          />
        ) : (
          <List
            dataSource={todos}
            loading={loading}
            renderItem={(todo) => (
              <List.Item
                actions={[
                  <Button
                    type="text"
                    danger
                    icon={<DeleteOutlined />}
                    onClick={() => deleteTodo(todo._id)}
                    size="small"
                  />
                ]}
                className={`${todo.completed ? 'opacity-60' : ''} hover:bg-gray-50 rounded-lg px-2`}
              >
                <div className="flex items-center w-full">
                  <Checkbox
                    checked={todo.completed}
                    onChange={() => toggleTodo(todo._id, todo.completed)}
                    className="mr-3"
                  />
                  <span 
                    className={`flex-1 ${todo.completed ? 'line-through text-gray-500' : 'text-gray-800'}`}
                  >
                    {todo.title}
                  </span>
                </div>
              </List.Item>
            )}
          />
        )}
      </Card>
    </div>
  )
}

export default TodoApp