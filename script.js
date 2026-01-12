const input = document.getElementById("todoInput");
const addBtn = document.getElementById("addBtn");
const list = document.getElementById("todoList");
const counter = document.getElementById("counter");

const clearDoneBtn = document.getElementById("clearDoneBtn");
const clearAllBtn = document.getElementById("clearAllBtn");
const filterBtns = document.querySelectorAll(".filter-btn");

let todos = loadTodos(); // {id, text, done}
let filter = "all"; // all | active | done

render();

// 추가(버튼)
addBtn.addEventListener("click", addTodo);

// 추가(Enter)
input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") addTodo();
});

function addTodo() {
  const text = input.value.trim();
  if (text === "") return;

  const newTodo = {
    id: Date.now(),
    text,
    done: false,
  };

  todos.unshift(newTodo);
  input.value = "";
  saveTodos();
  render();
}

// 리스트 클릭 이벤트(완료/삭제) - 이벤트 위임
list.addEventListener("click", (e) => {
  const li = e.target.closest("li");
  if (!li) return;

  const id = Number(li.dataset.id);

  // 삭제 버튼
  if (e.target.matches("[data-action='delete']")) {
    todos = todos.filter((t) => t.id !== id);
    saveTodos();
    render();
    return;
  }

  // 완료 체크박스
  if (e.target.matches("[data-action='toggle']")) {
    todos = todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
    saveTodos();
    render();
    return;
  }
});

// 더블클릭하면 수정모드
list.addEventListener("dblclick", (e) => {
  const li = e.target.closest("li");
  if (!li) return;
  const id = Number(li.dataset.id);

  const todo = todos.find((t) => t.id === id);
  if (!todo) return;

  // 이미 수정 중이면 무시
  if (li.querySelector("input.todo-edit")) return;

  const textEl = li.querySelector(".todo-text");
  const oldText = todo.text;

  const edit = document.createElement("input");
  edit.className = "todo-edit";
  edit.value = oldText;

  textEl.replaceWith(edit);
  edit.focus();
  edit.setSelectionRange(edit.value.length, edit.value.length);

  edit.addEventListener("keydown", (ev) => {
    if (ev.key === "Enter") {
      const next = edit.value.trim();
      if (next === "") return; // 비워두고 저장 못하게
      todos = todos.map((t) => (t.id === id ? { ...t, text: next } : t));
      saveTodos();
      render();
    }
    if (ev.key === "Escape") {
      render(); // 취소
    }
  });

  edit.addEventListener("blur", () => {
    render(); // 포커스 나가면 취소(원하면 저장으로 바꿔도 됨)
  });
});

// 필터 버튼
filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    filter = btn.dataset.filter;
    render();
  });
});

// 완료 삭제
clearDoneBtn.addEventListener("click", () => {
  todos = todos.filter((t) => !t.done);
  saveTodos();
  render();
});

// 전체 삭제
clearAllBtn.addEventListener("click", () => {
  todos = [];
  saveTodos();
  render();
});

function render() {
  // 필터 적용
  const filtered =
    filter === "all"
      ? todos
      : filter === "active"
      ? todos.filter((t) => !t.done)
      : todos.filter((t) => t.done);

  list.innerHTML = filtered
    .map((t) => {
      return `
        <li class="todo-item ${t.done ? "done" : ""}" data-id="${t.id}">
          <div class="todo-left">
            <input type="checkbox" data-action="toggle" ${t.done ? "checked" : ""}/>
            <span class="todo-text">${escapeHtml(t.text)}</span>
          </div>
          <button class="icon-btn" data-action="delete">삭제</button>
        </li>
      `;
    })
    .join("");

  // 카운터
  const total = todos.length;
  const doneCount = todos.filter((t) => t.done).length;
  const activeCount = total - doneCount;
  counter.textContent = `전체 ${total}개 · 진행중 ${activeCount}개 · 완료 ${doneCount}개`;

  // 입력창 포커스 유지(편함)
  input.focus();
}

function saveTodos() {
  localStorage.setItem("todos", JSON.stringify(todos));
}

function loadTodos() {
  const raw = localStorage.getItem("todos");
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

// XSS 방지용(입력에 <script> 같은거 넣어도 안전)
function escapeHtml(str) {
  return str
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
