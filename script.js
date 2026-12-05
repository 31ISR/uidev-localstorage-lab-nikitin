const STORAGE_KEY = 'todos'

const form = document.getElementById('todo-form')
const input = document.getElementById('todo-input')
const list = document.getElementById('todo-list')
const emptyState = document.getElementById('empty-state')
const counter = document.getElementById('counter')
const clearBtn = document.getElementById('clear-btn')

let todos = []

function loadTodos() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY)
        if (!raw) {
            todos = []
            return
        }
        const parsed = JSON.parse(raw)
        todos = Array.isArray(parsed) ? parsed : []
    } catch (error) {
        console.error('Не удалось прочитать задачи из localStorage:', error)
        todos = []
    }
}

function saveTodos() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
    } catch (error) {
        console.error('Не удалось записать в localStorage:', error)
    }
}


function createTodoNode(todo) {
    const item = document.createElement('li')
    item.className = 'todo' + (todo.done ? ' todo--done' : '')
    item.dataset.id = todo.id

    const checkbox = document.createElement('input')
    checkbox.type = 'checkbox'
    checkbox.className = 'todo__checkbox'
    checkbox.checked = todo.done

    const label = document.createElement('span')
    label.className = 'todo__text'
    label.textContent = todo.text

    const deleteButton = document.createElement('button')
    deleteButton.type = 'button'
    deleteButton.className = 'todo__delete'
    deleteButton.textContent = '✕'
    deleteButton.setAttribute('aria-label', 'Удалить задачу')

    item.append(checkbox, label, deleteButton)
    return item
}

function render() {
    const fragment = document.createDocumentFragment()
    todos.forEach((todo) => fragment.append(createTodoNode(todo)))
    list.replaceChildren(fragment)

    emptyState.hidden = todos.length > 0

    const doneCount = todos.reduce((count, todo) => count + (todo.done ? 1 : 0), 0)
    counter.textContent = `Всего: ${todos.length} | Выполнено: ${doneCount}`
}

function addTodo(text) {
    todos.push({
        id: Date.now(),
        text: text.trim(),
        done: false,
        createdAt: new Date().toISOString(),
    })
    saveTodos()
    render()
}

function toggleTodo(id) {
    const todo = todos.find((item) => item.id === id)
    if (!todo) return
    todo.done = !todo.done
    saveTodos()
    render()
}

function deleteTodo(id) {
    todos = todos.filter((item) => item.id !== id)
    saveTodos()
    render()
}

function clearTodos() {
    if (todos.length === 0) return
    if (!confirm('Удалить все задачи?')) return
    todos = []
    saveTodos()
    render()
}

form.addEventListener('submit', (event) => {
    event.preventDefault()
    const text = input.value.trim()
    if (!text) return
    addTodo(text)
    input.value = ''
    input.focus()
})

list.addEventListener('click', (event) => {
    const item = event.target.closest('.todo')
    if (!item) return
    const id = Number(item.dataset.id)

    if (event.target.classList.contains('todo__checkbox')) {
        toggleTodo(id)
    } else if (event.target.classList.contains('todo__delete')) {
        deleteTodo(id)
    }
})

clearBtn.addEventListener('click', clearTodos)

loadTodos()
render()

