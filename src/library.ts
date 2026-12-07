/**
 * 斯丹康增补 —— 记忆库标签页（settings.section 二级分区）。
 *
 * 底包（meow-memory）只有设置页，看不到具体记忆。这里补三样它没有的：
 *   1. 记忆库：全部记忆可看、可搜、可直接改（命中纯蓝底，不加复制/朗读/追问条）；
 *   2. 删除：二次确认弹窗，取消黑字、确认红字；
 *   3. 回收站：已删条目按自己的删除时间倒计时，7 天后自动清除，可恢复或彻底删除。
 * 回收站只在这张页面出现——AI 侧的读路径全部按「不存在」处理。
 */

import * as React from 'react'

const SECTION_NS = 'meow-memory-library'
const CSS_ID = 'dsh-sidankang-memory-library-css'

const CSS = `
/* 配色全部走宿主变量：宿主可能是浅色或深色主题，写死颜色就会白底白字。
   出问题时的兜底值按浅色主题取（#1F1B16 墨色 / #D8D2C6 分隔线）。 */
.xlm_lib{--ink:var(--dsw-alias-label-primary,#1F1B16);--ink2:var(--dsw-alias-label-secondary,#5B544B);
  --ink3:var(--dsw-alias-label-caption,#7D766B);--line:var(--dsw-alias-border-l3,#D5CEC1);
  --line2:var(--dsw-alias-border-l2,#E4DFD4);--accent:#A9703C;--code-bg:rgba(127,127,127,.07);
  display:flex;flex-direction:column;max-width:820px;color:var(--ink)}
.xlm_lib *{box-sizing:border-box}
.xlm_lib_head{display:flex;align-items:baseline;justify-content:space-between;gap:12px;padding-bottom:10px;border-bottom:1px solid var(--line)}
.xlm_lib_title{font-size:15px;font-weight:600;letter-spacing:.02em;color:var(--ink)}
.xlm_lib_meta{font-size:11px;color:var(--ink3)}
.xlm_tabs{display:flex;gap:18px;border-bottom:1px solid var(--line2);margin-top:2px}
.xlm_tab{background:none;border:0;padding:9px 0 8px;font:inherit;font-size:12.5px;color:var(--ink3);cursor:pointer;position:relative}
.xlm_tab[data-on="1"]{color:var(--ink);font-weight:500}
.xlm_tab[data-on="1"]::after{content:'';position:absolute;left:0;right:0;bottom:-1px;height:2px;background:var(--accent)}
.xlm_tools{display:flex;align-items:center;gap:12px;padding:10px 0;flex-wrap:wrap}
.xlm_search{flex:1;min-width:160px;background:transparent;border:0;border-bottom:1px solid var(--line);
  color:var(--ink);font:inherit;font-size:13px;padding:5px 2px;outline:none}
.xlm_search::placeholder{color:var(--ink3)}
.xlm_search:focus{border-bottom-color:var(--accent)}
.xlm_count{font-size:11.5px;color:var(--ink3);font-variant-numeric:tabular-nums}
.xlm_list{display:flex;flex-direction:column}
.xlm_mem{display:grid;grid-template-areas:"head time" "cat time" "intro time";grid-template-columns:1fr auto;
  gap:4px 16px;padding:12px 2px;border-bottom:1px solid var(--line2);cursor:pointer;text-align:left;
  background:none;border-left:0;border-right:0;border-top:0;font:inherit;color:inherit;width:100%}
.xlm_mem:hover{background:rgba(127,127,127,.05)}
.xlm_mem_head{grid-area:head;font-size:13.5px;font-weight:500;color:var(--ink);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.xlm_mem_cat{grid-area:cat;font-size:11.5px;color:var(--ink3)}
.xlm_mem_intro{grid-area:intro;font-size:12.5px;color:var(--ink2);line-height:1.6;margin-top:3px;
  display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.xlm_mem_time{grid-area:time;display:flex;flex-direction:column;gap:2px;text-align:right;font-size:11px;
  color:var(--ink3);font-variant-numeric:tabular-nums;white-space:nowrap}
.xlm_empty{padding:26px 2px;font-size:12.5px;color:var(--ink2)}
.xlm_detail{padding-top:12px;display:flex;flex-direction:column;gap:14px}
.xlm_back{align-self:flex-start;background:none;border:0;padding:0;font:inherit;font-size:12.5px;color:var(--ink2);cursor:pointer}
.xlm_back:hover{color:var(--ink)}
.xlm_field{display:flex;flex-direction:column;gap:6px}
.xlm_field label{font-size:11.5px;color:var(--ink3)}
.xlm_input,.xlm_sel{background:transparent;border:0;border-bottom:1px solid var(--line);color:var(--ink);
  font:inherit;font-size:13px;padding:6px 2px;outline:none;width:100%}
.xlm_input:focus,.xlm_sel:focus{border-bottom-color:var(--accent)}
/* 正文按代码块呈现：等宽、独立底、细框，长文本也看得清。 */
.xlm_area{background:var(--code-bg);border:1px solid var(--line);border-radius:3px;color:var(--ink);
  font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12.5px;line-height:1.8;
  padding:12px 14px;width:100%;min-height:200px;resize:vertical;outline:none;white-space:pre-wrap}
.xlm_area:focus{border-color:var(--accent)}
.xlm_row{display:flex;gap:14px;flex-wrap:wrap}
.xlm_row>*{flex:1;min-width:140px}
.xlm_actions{display:flex;align-items:center;gap:10px;padding-top:2px;flex-wrap:wrap}
.xlm_btn{background:transparent;border:1px solid var(--line);color:var(--ink);font:inherit;font-size:12.5px;
  padding:6px 14px;cursor:pointer;border-radius:2px}
.xlm_btn:hover{border-color:var(--accent);color:var(--accent)}
.xlm_btn_primary{background:var(--accent);border-color:var(--accent);color:#fff}
.xlm_btn_primary:hover{color:#fff;filter:brightness(1.06)}
.xlm_btn_danger{border-color:rgba(180,80,70,.6);color:#B4504A}
.xlm_btn_danger:hover{border-color:#B4504A;color:#9E3833}
.xlm_btn:disabled{opacity:.45;cursor:default}
.xlm_stamp{font-size:11px;color:var(--ink3);font-variant-numeric:tabular-nums}
.xlm_mask{position:fixed;inset:0;background:rgba(20,18,16,.45);display:flex;align-items:center;justify-content:center;z-index:60}
.xlm_dialog{background:var(--dsw-alias-bg-l1,#FFFDF8);color:var(--ink);border-radius:4px;padding:22px 24px;
  max-width:360px;width:calc(100% - 48px);box-shadow:0 18px 48px rgba(0,0,0,.28);border:1px solid var(--line)}
.xlm_dialog h3{margin:0 0 10px;font-size:14px;font-weight:600;color:var(--ink)}
.xlm_dialog p{margin:0 0 18px;font-size:12.5px;line-height:1.75;color:var(--ink2)}
.xlm_dialog_actions{display:flex;justify-content:flex-end;gap:10px}
.xlm_dialog_cancel{background:none;border:1px solid var(--line);color:var(--ink);font:inherit;font-size:12.5px;
  padding:6px 14px;cursor:pointer;border-radius:2px}
.xlm_dialog_ok{background:none;border:1px solid rgba(180,80,70,.6);color:#B4504A;font:inherit;font-size:12.5px;
  padding:6px 14px;cursor:pointer;border-radius:2px}
mark.xlm_mark{background:#2E6BE6;color:#fff;padding:0 1px;border-radius:0}
`

export interface LibraryItem {
  id: string
  level: string
  title: string
  content: string
  project: string | null
  importance: number
  status: string
  created_at: number
  updated_at: number
  deleted_at: number | null
}

const LEVEL_LABEL: Record<string, string> = {
  soul: 'AI 自身',
  user: '用户',
  project: '项目',
  fact: '事实',
  lesson: '教训',
  topic: '话题',
  rules: '准则',
}

const LEVEL_OPTIONS = ['fact', 'lesson', 'topic', 'rules', 'project', 'user', 'soul']

function stamp(ms: number | null): string {
  if (!ms) return '—'
  const d = new Date(ms)
  const p = (n: number): string => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
}

/** 回收站剩余天数：按这一条自己的删除时间算（昨天删的剩 6 天）。 */
function daysLeft(deletedAt: number | null): number {
  if (!deletedAt) return 7
  const rest = 7 * 86_400_000 - (Date.now() - deletedAt)
  return Math.max(0, Math.ceil(rest / 86_400_000))
}

function introOf(item: LibraryItem): string {
  return (item.content || '').replace(/\s+/g, ' ').slice(0, 120)
}

/** 命中处纯蓝底高亮；无按钮、无朗读条、无把手。 */
function Highlight(props: { text: string; query: string }): React.ReactElement {
  const { text, query } = props
  const q = query.trim()
  if (!q) return React.createElement(React.Fragment, null, text)
  const lower = text.toLowerCase()
  const needle = q.toLowerCase()
  const out: React.ReactNode[] = []
  let at = 0
  let hit = lower.indexOf(needle)
  let key = 0
  while (hit >= 0) {
    if (hit > at) out.push(text.slice(at, hit))
    out.push(React.createElement('mark', { key: key++, className: 'xlm_mark' }, text.slice(hit, hit + q.length)))
    at = hit + q.length
    hit = lower.indexOf(needle, at)
  }
  if (at < text.length) out.push(text.slice(at))
  return React.createElement(React.Fragment, null, ...out)
}

async function api(path: string, init?: RequestInit): Promise<unknown> {
  const res = await fetch(path, { cache: 'no-store', ...(init ?? {}) })
  const body = (await res.json().catch(() => ({}))) as Record<string, unknown>
  if (!res.ok || body.ok === false) throw new Error(String(body.error ?? `请求失败（${res.status}）`))
  return body
}

export function MemoryLibrary(): React.ReactElement {
  const [tab, setTab] = React.useState<'active' | 'trash'>('active')
  const [items, setItems] = React.useState<LibraryItem[]>([])
  const [trashCount, setTrashCount] = React.useState(0)
  const [query, setQuery] = React.useState('')
  const [openId, setOpenId] = React.useState<string | null>(null)
  const [draft, setDraft] = React.useState<{ title: string; content: string; project: string; level: string; importance: number } | null>(null)
  const [confirm, setConfirm] = React.useState<{ item: LibraryItem; mode: 'delete' | 'purge' } | null>(null)
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState('')

  const load = React.useCallback(async (which: 'active' | 'trash') => {
    setError('')
    try {
      const body = (await api(`/meow-memory/memories${which === 'trash' ? '?trash=1' : ''}`)) as {
        items?: LibraryItem[]
        trashCount?: number
      }
      setItems(body.items ?? [])
      setTrashCount(body.trashCount ?? 0)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    }
  }, [])

  React.useEffect(() => {
    void load(tab)
  }, [tab, load])

  const current = openId ? items.find((item) => item.id === openId) ?? null : null
  const filtered = items.filter((item) => {
    const q = query.trim().toLowerCase()
    if (!q) return true
    return `${item.title} ${item.content} ${item.project ?? ''}`.toLowerCase().includes(q)
  })

  const openDetail = (item: LibraryItem): void => {
    setOpenId(item.id)
    setDraft({
      title: item.title,
      content: item.content,
      project: item.project ?? '',
      level: item.level,
      importance: item.importance,
    })
  }

  const save = async (): Promise<void> => {
    if (!draft) return
    setBusy(true)
    try {
      await api('/meow-memory/memories/save', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ id: openId ?? undefined, ...draft }),
      })
      setOpenId(null)
      await load(tab)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }

  const act = async (path: string, id: string): Promise<void> => {
    setBusy(true)
    try {
      await api(path, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ id }),
      })
      setOpenId(null)
      await load(tab)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }

  const header = React.createElement('div', { className: 'xlm_lib_head' },
    React.createElement('span', { className: 'xlm_lib_title' }, '斯丹康记忆'),
    React.createElement('span', { className: 'xlm_lib_meta' }, 'v0.4.3 · 阿U'),
  )

  const tabs = React.createElement('div', { className: 'xlm_tabs' },
    (['active', 'trash'] as const).map((key) =>
      React.createElement('button', {
        key,
        type: 'button',
        className: 'xlm_tab',
        'data-on': tab === key ? '1' : '0',
        onClick: () => { setTab(key); setOpenId(null) },
      }, key === 'active' ? '记忆库' : `回收站${trashCount > 0 ? ` ${trashCount}` : ''}`),
    ),
  )

  if (current && draft) {
    const detail = React.createElement('div', { className: 'xlm_detail' },
      React.createElement('button', { type: 'button', className: 'xlm_back', onClick: () => setOpenId(null) }, '← 返回'),
      React.createElement('div', { className: 'xlm_row' },
        React.createElement('div', { className: 'xlm_field' },
          React.createElement('label', null, '标题'),
          React.createElement('input', {
            className: 'xlm_input',
            value: draft.title,
            onChange: (e: React.ChangeEvent<HTMLInputElement>) => setDraft({ ...draft, title: e.target.value }),
          }),
        ),
        React.createElement('div', { className: 'xlm_field' },
          React.createElement('label', null, '分类'),
          React.createElement('select', {
            className: 'xlm_sel',
            value: draft.level,
            onChange: (e: React.ChangeEvent<HTMLSelectElement>) => setDraft({ ...draft, level: e.target.value }),
          }, LEVEL_OPTIONS.map((level) => React.createElement('option', { key: level, value: level }, LEVEL_LABEL[level] ?? level))),
        ),
      ),
      React.createElement('div', { className: 'xlm_field' },
        React.createElement('label', null, '正文'),
        React.createElement('textarea', {
          className: 'xlm_area',
          value: draft.content,
          onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => setDraft({ ...draft, content: e.target.value }),
        }),
      ),
      React.createElement('div', { className: 'xlm_row' },
        React.createElement('div', { className: 'xlm_field' },
          React.createElement('label', null, '项目（可空）'),
          React.createElement('input', {
            className: 'xlm_input',
            value: draft.project,
            onChange: (e: React.ChangeEvent<HTMLInputElement>) => setDraft({ ...draft, project: e.target.value }),
          }),
        ),
        React.createElement('div', { className: 'xlm_field' },
          React.createElement('label', null, '重要性 1–4'),
          React.createElement('input', {
            className: 'xlm_input',
            type: 'number',
            min: 1,
            max: 4,
            value: draft.importance,
            onChange: (e: React.ChangeEvent<HTMLInputElement>) => setDraft({ ...draft, importance: Number(e.target.value) || 1 }),
          }),
        ),
      ),
      React.createElement('div', { className: 'xlm_stamp' },
        `首次记录 ${stamp(current.created_at)}　最近修改 ${stamp(current.updated_at)}`),
      React.createElement('div', { className: 'xlm_actions' },
        React.createElement('button', { type: 'button', className: 'xlm_btn xlm_btn_primary', disabled: busy, onClick: () => void save() }, '保存'),
        tab === 'active'
          ? React.createElement('button', {
              type: 'button',
              className: 'xlm_btn xlm_btn_danger',
              disabled: busy,
              onClick: () => setConfirm({ item: current, mode: 'delete' }),
            }, '删除')
          : React.createElement(React.Fragment, null,
              React.createElement('button', {
                type: 'button',
                className: 'xlm_btn',
                disabled: busy,
                onClick: () => void act('/meow-memory/memories/restore', current.id),
              }, '恢复'),
              React.createElement('button', {
                type: 'button',
                className: 'xlm_btn xlm_btn_danger',
                disabled: busy,
                onClick: () => setConfirm({ item: current, mode: 'purge' }),
              }, '彻底删除'),
            ),
      ),
    )
    return React.createElement('div', { className: 'xlm_lib' }, header, tabs, error ? React.createElement('div', { className: 'xlm_empty' }, error) : null, detail)
  }

  const list = React.createElement('div', { className: 'xlm_list' },
    filtered.length === 0
      ? React.createElement('div', { className: 'xlm_empty' },
          tab === 'active' ? '库里还没有记忆。' : '回收站是空的。')
      : filtered.map((item) =>
          React.createElement('button', {
            key: item.id,
            type: 'button',
            className: 'xlm_mem',
            onClick: () => openDetail(item),
          },
            React.createElement('span', { className: 'xlm_mem_head' },
              React.createElement(Highlight, { text: item.title || item.content.slice(0, 40), query })),
            React.createElement('span', { className: 'xlm_mem_cat' },
              `${LEVEL_LABEL[item.level] ?? item.level}${item.project ? ` · ${item.project}` : ''}${tab === 'trash' ? ` · 剩 ${daysLeft(item.deleted_at)} 天` : ''}`),
            React.createElement('span', { className: 'xlm_mem_intro' },
              React.createElement(Highlight, { text: introOf(item), query })),
            React.createElement('span', { className: 'xlm_mem_time' },
              React.createElement('span', null, React.createElement('b', null, '首次 '), stamp(item.created_at)),
              React.createElement('span', null, React.createElement('b', null, '修改 '), stamp(item.updated_at)),
            ),
          ),
        ),
  )

  const dialog = confirm
    ? React.createElement('div', { className: 'xlm_mask', onClick: () => setConfirm(null) },
        React.createElement('div', { className: 'xlm_dialog', onClick: (e: React.MouseEvent) => e.stopPropagation() },
          React.createElement('h3', null, confirm.mode === 'purge' ? '彻底删除这条记忆？' : '确认删除这条记忆？'),
          React.createElement('p', null, confirm.mode === 'purge'
            ? '彻底删除后无法恢复，AI 也不会再参考它。'
            : '删除后 AI 将不参考该记忆。7 天内可在回收站恢复，过期自动清除。'),
          React.createElement('div', { className: 'xlm_dialog_actions' },
            React.createElement('button', { type: 'button', className: 'xlm_dialog_cancel', onClick: () => setConfirm(null) }, '取消'),
            React.createElement('button', {
              type: 'button',
              className: 'xlm_dialog_ok',
              onClick: () => void act(confirm.mode === 'purge' ? '/meow-memory/memories/purge' : '/meow-memory/memories/delete', confirm.item.id)
                .then(() => setConfirm(null)),
            }, '确认删除'),
          ),
        ),
      )
    : null

  return React.createElement('div', { className: 'xlm_lib' },
    header,
    tabs,
    React.createElement('div', { className: 'xlm_tools' },
      React.createElement('input', {
        className: 'xlm_search',
        placeholder: '搜索名称、标题或内容',
        value: query,
        onChange: (e: React.ChangeEvent<HTMLInputElement>) => setQuery(e.target.value),
      }),
      React.createElement('span', { className: 'xlm_count' }, `${filtered.length} 条`),
    ),
    error ? React.createElement('div', { className: 'xlm_empty' }, error) : null,
    list,
    dialog,
  )
}

/** 注册「斯丹康记忆」二级设置分区。宿主没有 settings.section 时静默跳过。 */
export function applyLibraryPage(ctx: {
  slots?: { inject?: (name: string, cb: () => unknown) => () => void; register?: (slot: unknown, component: unknown) => () => void }
}): () => void {
  if (typeof document !== 'undefined') {
    for (const stale of Array.from(document.querySelectorAll(`style[data-library-css="${CSS_ID}"]`))) stale.remove()
    const style = document.createElement('style')
    style.dataset.libraryCss = CSS_ID
    style.textContent = CSS
    document.head.appendChild(style)
  }
  const slots = ctx?.slots
  if (slots === undefined || typeof slots.inject !== 'function' || typeof slots.register !== 'function') {
    return () => undefined
  }
  // label 必给：settings.section 没有 label 就不在分区列表里出条目，
  // 页面等于藏起来了（0.4.0/0.4.1 就是这个原因找不到回收站）。
  const label = (): string => {
    const lang = typeof navigator !== 'undefined' ? String(navigator.language || '') : ''
    return lang.toLowerCase().startsWith('en') ? 'Memory Library' : '记忆库'
  }
  const dispose = slots.inject('settings.section', () =>
    slots.register!({ name: 'settings.section', id: SECTION_NS, order: 36, label }, MemoryLibrary),
  )
  return () => {
    try {
      dispose()
    } catch {
      /* 清理失败不阻塞 */
    }
  }
}
