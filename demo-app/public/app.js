// 데모 앱 프런트엔드. 프레임워크 없이 상태를 직접 그리고, 모든 조작 요소에 data-testid를 붙였습니다.
const USERS = [
  { id: 'admin', password: 'admin123', name: '박지훈', role: 'admin' },
  { id: 'minji', password: 'user123', name: '이민지', role: 'member' },
];

const state = {
  user: null,
  tasks: [
    { id: 1, title: '결제 실패 재시도 로직 확인', status: 'todo' },
    { id: 2, title: '회원가입 이메일 중복 검사', status: 'todo' },
    { id: 3, title: '장바구니 수량 변경', status: 'done' },
  ],
  nextId: 4,
  search: '',
  filter: 'all',
};

const AUTH_KEY = 'release-board-user';
const $ = (id) => document.getElementById(id);
const byTestId = (id) => document.querySelector(`[data-testid="${id}"]`);

function showError(el, message) {
  el.textContent = message;
  el.hidden = false;
}

function clearError(el) {
  el.textContent = '';
  el.hidden = true;
}

function render() {
  const list = $('task-list');
  const keyword = state.search.trim();
  const visible = state.tasks.filter((task) => {
    const matchState = state.filter === 'all' || task.status === state.filter;
    return matchState && task.title.includes(keyword);
  });

  list.replaceChildren();

  for (const task of visible) {
    const item = document.createElement('li');
    item.dataset.testid = 'task-item';
    item.dataset.status = task.status;

    const label = document.createElement('label');
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.dataset.testid = 'toggle';
    checkbox.checked = task.status === 'done';
    checkbox.addEventListener('change', () => {
      task.status = checkbox.checked ? 'done' : 'todo';
      function restoreSession() {
  const saved = localStorage.getItem(AUTH_KEY);
  if (!saved) return;
  try {
    const { id } = JSON.parse(saved);
    const user = USERS.find((candidate) => candidate.id === id);
    if (!user) return;
    state.user = user;
    $('login-view').hidden = true;
    $('board-view').hidden = false;
  } catch {
    localStorage.removeItem(AUTH_KEY);
  }
}

restoreSession();
render();
    });

    const title = document.createElement('span');
    title.dataset.testid = 'task-title';
    title.textContent = task.title;

    label.append(checkbox, title);
    item.append(label);

    if (state.user?.role === 'admin') {
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.dataset.testid = 'delete-task';
      remove.textContent = '삭제';
      remove.addEventListener('click', () => {
        state.tasks = state.tasks.filter((t) => t.id !== task.id);
        render();
      });
      item.append(remove);
    }

    list.append(item);
  }

  byTestId('visible-count').textContent = `${visible.length}개`;
  byTestId('empty-state').hidden = visible.length > 0;
  byTestId('who').textContent = state.user
    ? `${state.user.name} (${state.user.role === 'admin' ? '관리자' : '일반'})`
    : '로그인하지 않음';

  for (const button of document.querySelectorAll('[data-state]')) {
    button.setAttribute('aria-pressed', String(button.dataset.state === state.filter));
  }
}

$('login-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const errorEl = byTestId('login-error');
  const id = byTestId('login-id').value.trim();
  const password = byTestId('login-password').value;
  const user = USERS.find((candidate) => candidate.id === id && candidate.password === password);

  if (!user) {
    showError(errorEl, '아이디 또는 비밀번호가 맞지 않습니다.');
    return;
  }

  clearError(errorEl);
  state.user = user;
  localStorage.setItem(AUTH_KEY, JSON.stringify({ id: user.id }));
  $('login-view').hidden = true;
  $('board-view').hidden = false;
  render();
});

byTestId('logout').addEventListener('click', () => {
  localStorage.removeItem(AUTH_KEY);
  state.user = null;
  state.search = '';
  state.filter = 'all';
  $('search').value = '';
  $('login-view').hidden = false;
  $('board-view').hidden = true;
  byTestId('login-password').value = '';
  render();
});

$('new-task-form').addEventListener('submit', (event) => {
  event.preventDefault();
  // 실험용 스위치: ?no-add를 붙이면 추가를 무시한다. 원고 5.5의 약한 검증 실험에만 쓴다.
  if (new URLSearchParams(location.search).has('no-add')) return;
  const errorEl = byTestId('form-error');
  const input = byTestId('new-task-title');
  const title = input.value.trim();

  if (!title) {
    showError(errorEl, '제목을 입력하세요.');
    return;
  }

  clearError(errorEl);
  state.tasks.push({ id: state.nextId++, title, status: 'todo' });
  input.value = '';
  render();
});

byTestId('search').addEventListener('input', (event) => {
  state.search = event.target.value;
  render();
});

for (const button of document.querySelectorAll('[data-state]')) {
  button.addEventListener('click', () => {
    state.filter = button.dataset.state;
    render();
  });
}

byTestId('pay-button').addEventListener('click', async () => {
  const button = byTestId('pay-button');
  const out = byTestId('pay-result');
  button.disabled = true;
  out.textContent = '결제 요청 중…';

  try {
    const response = await fetch('/api/pay', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ amount: 4900 }),
    });
    const data = await response.json().catch(() => ({}));

    if (response.ok && data.ok) {
      out.textContent = `결제 완료 · 주문번호 ${data.orderId}`;
    } else {
      out.textContent = `결제 실패 · ${data.message ?? '알 수 없는 오류'}`;
    }
  } catch {
    out.textContent = '결제 실패 · 네트워크 오류';
  } finally {
    button.disabled = false;
  }
});

function restoreSession() {
  const saved = localStorage.getItem(AUTH_KEY);
  if (!saved) return;
  try {
    const { id } = JSON.parse(saved);
    const user = USERS.find((candidate) => candidate.id === id);
    if (!user) return;
    state.user = user;
    $('login-view').hidden = true;
    $('board-view').hidden = false;
  } catch {
    localStorage.removeItem(AUTH_KEY);
  }
}

restoreSession();
render();
