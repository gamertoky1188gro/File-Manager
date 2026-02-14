import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Copy,
  Folder,
  FolderPlus,
  Home,
  Moon,
  Pin,
  RefreshCw,
  Search,
  Sun,
  Trash2,
} from 'lucide-react';

const initialTree = {
  '/': {
    type: 'folder',
    children: ['Home', 'Documents', 'Pictures', 'Downloads', 'Network'],
    modified: Date.now(),
  },
  '/Home': {
    type: 'folder',
    children: ['Projects', 'Notes.txt'],
    modified: Date.now() - 1000 * 60 * 5,
  },
  '/Home/Projects': {
    type: 'folder',
    children: ['Roadmap.md', 'Archive.zip'],
    modified: Date.now() - 1000 * 60 * 25,
  },
  '/Home/Projects/Roadmap.md': {
    type: 'file',
    size: 2400,
    extension: 'md',
    modified: Date.now() - 1000 * 60 * 60,
  },
  '/Home/Projects/Archive.zip': {
    type: 'file',
    size: 982341,
    extension: 'zip',
    modified: Date.now() - 1000 * 60 * 60 * 5,
  },
  '/Home/Notes.txt': {
    type: 'file',
    size: 320,
    extension: 'txt',
    modified: Date.now() - 1000 * 60 * 12,
  },
  '/Documents': {
    type: 'folder',
    children: ['Invoices', 'Resume.docx'],
    modified: Date.now() - 1000 * 60 * 50,
  },
  '/Documents/Invoices': {
    type: 'folder',
    children: ['May.pdf', 'June.pdf'],
    modified: Date.now() - 1000 * 60 * 100,
  },
  '/Documents/Invoices/May.pdf': { type: 'file', size: 25001, extension: 'pdf', modified: Date.now() - 1000 * 60 * 150 },
  '/Documents/Invoices/June.pdf': { type: 'file', size: 27811, extension: 'pdf', modified: Date.now() - 1000 * 60 * 120 },
  '/Documents/Resume.docx': { type: 'file', size: 11342, extension: 'docx', modified: Date.now() - 1000 * 60 * 110 },
  '/Pictures': {
    type: 'folder',
    children: ['Vacation.jpg', 'Family.png'],
    modified: Date.now() - 1000 * 60 * 20,
  },
  '/Pictures/Vacation.jpg': { type: 'file', size: 3451102, extension: 'jpg', modified: Date.now() - 1000 * 60 * 10 },
  '/Pictures/Family.png': { type: 'file', size: 2112300, extension: 'png', modified: Date.now() - 1000 * 60 * 15 },
  '/Downloads': {
    type: 'folder',
    children: ['Installer.iso', 'Tools.exe'],
    modified: Date.now() - 1000 * 60 * 30,
  },
  '/Downloads/Installer.iso': { type: 'file', size: 2987654321, extension: 'iso', modified: Date.now() - 1000 * 60 * 200 },
  '/Downloads/Tools.exe': { type: 'file', size: 6678321, extension: 'exe', modified: Date.now() - 1000 * 60 * 32 },
  '/Network': {
    type: 'folder',
    children: ['ServerShare'],
    modified: Date.now() - 1000 * 60 * 60 * 24,
  },
  '/Network/ServerShare': { type: 'folder', children: ['Readme.txt'], modified: Date.now() - 1000 * 60 * 500 },
  '/Network/ServerShare/Readme.txt': { type: 'file', size: 770, extension: 'txt', modified: Date.now() - 1000 * 60 * 450 },
};

const quickAccessDefaults = ['/Home', '/Documents', '/Downloads'];
const views = ['Extra Large', 'Large', 'Medium', 'Small', 'List', 'Details', 'Tiles', 'Content'];

const getParentPath = (path) => {
  if (path === '/') return '/';
  const parts = path.split('/').filter(Boolean);
  parts.pop();
  return parts.length ? `/${parts.join('/')}` : '/';
};

const fullPath = (currentPath, name) => (currentPath === '/' ? `/${name}` : `${currentPath}/${name}`);

const formatSize = (size = 0) => {
  const units = ['B', 'KB', 'MB', 'GB'];
  let value = size;
  let i = 0;
  while (value >= 1024 && i < units.length - 1) {
    value /= 1024;
    i += 1;
  }
  return `${value.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
};

export default function App() {
  const [tree, setTree] = useState(initialTree);
  const [tabs, setTabs] = useState([{ id: 1, path: '/Home', history: ['/Home'], index: 0 }]);
  const [activeTabId, setActiveTabId] = useState(1);
  const [quickAccess, setQuickAccess] = useState(quickAccessDefaults);
  const [recent, setRecent] = useState([]);
  const [search, setSearch] = useState('');
  const [selection, setSelection] = useState([]);
  const [clipboard, setClipboard] = useState(null);
  const [sortBy, setSortBy] = useState('name');
  const [groupByType, setGroupByType] = useState(false);
  const [view, setView] = useState('Details');
  const [showHidden, setShowHidden] = useState(true);
  const [showExtensions, setShowExtensions] = useState(true);
  const [showPreview, setShowPreview] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  const activeTab = tabs.find((tab) => tab.id === activeTabId);
  const currentPath = activeTab?.path ?? '/';

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  const currentItems = useMemo(() => {
    const node = tree[currentPath];
    if (!node || node.type !== 'folder') return [];

    let rows = (node.children ?? [])
      .map((name) => {
        const path = fullPath(currentPath, name);
        return { name, path, ...tree[path] };
      })
      .filter(Boolean)
      .filter((item) => (showHidden ? true : !item.name?.startsWith('.')))
      .filter((item) => item.name.toLowerCase().includes(search.toLowerCase()));

    rows = rows.sort((a, b) => {
      if (sortBy === 'date') return b.modified - a.modified;
      if (sortBy === 'size') return (b.size ?? 0) - (a.size ?? 0);
      if (sortBy === 'type') return (a.extension ?? '').localeCompare(b.extension ?? '');
      return a.name.localeCompare(b.name);
    });

    return rows;
  }, [tree, currentPath, search, sortBy, showHidden]);

  const pushHistory = (targetPath) => {
    setTabs((prev) =>
      prev.map((tab) => {
        if (tab.id !== activeTabId) return tab;
        const history = tab.history.slice(0, tab.index + 1);
        history.push(targetPath);
        return { ...tab, path: targetPath, history, index: history.length - 1 };
      }),
    );
    setSelection([]);
    setRecent((prev) => [targetPath, ...prev.filter((x) => x !== targetPath)].slice(0, 8));
  };

  const navigateHistory = (step) => {
    setTabs((prev) =>
      prev.map((tab) => {
        if (tab.id !== activeTabId) return tab;
        const newIndex = tab.index + step;
        if (newIndex < 0 || newIndex >= tab.history.length) return tab;
        return { ...tab, index: newIndex, path: tab.history[newIndex] };
      }),
    );
    setSelection([]);
  };

  const newFolder = () => {
    const base = 'New Folder';
    const children = tree[currentPath]?.children ?? [];
    let name = base;
    let n = 1;
    while (children.includes(name)) {
      n += 1;
      name = `${base} (${n})`;
    }
    const path = fullPath(currentPath, name);
    setTree((prev) => ({
      ...prev,
      [path]: { type: 'folder', children: [], modified: Date.now() },
      [currentPath]: { ...prev[currentPath], children: [...prev[currentPath].children, name], modified: Date.now() },
    }));
  };

  const renameSelected = () => {
    if (selection.length !== 1) return;
    const oldName = selection[0];
    const next = prompt('Rename to:', oldName);
    if (!next || next === oldName) return;
    const oldPath = fullPath(currentPath, oldName);
    const newPath = fullPath(currentPath, next);
    if (tree[newPath]) return alert('Name exists');

    const updated = { ...tree };
    updated[newPath] = updated[oldPath];
    delete updated[oldPath];
    updated[currentPath] = {
      ...updated[currentPath],
      children: updated[currentPath].children.map((name) => (name === oldName ? next : name)),
      modified: Date.now(),
    };
    setTree(updated);
    setSelection([next]);
  };

  const deleteSelected = (permanent = false) => {
    if (!selection.length) return;
    const copy = { ...tree };
    for (const name of selection) {
      const path = fullPath(currentPath, name);
      delete copy[path];
    }
    copy[currentPath] = {
      ...copy[currentPath],
      children: copy[currentPath].children.filter((name) => !selection.includes(name)),
      modified: Date.now(),
    };
    setTree(copy);
    setSelection([]);
    if (!permanent) {
      setRecent((prev) => [`Deleted ${selection.join(', ')}`, ...prev].slice(0, 8));
    }
  };

  const copyOrCut = (mode) => {
    if (!selection.length) return;
    setClipboard({ mode, items: selection });
  };

  const pasteClipboard = () => {
    if (!clipboard) return;
    const parent = tree[currentPath];
    if (!parent || parent.type !== 'folder') return;

    setTree((prev) => {
      const updated = { ...prev };
      const newChildren = [...parent.children];

      clipboard.items.forEach((name) => {
        const sourcePath = fullPath(currentPath, name);
        if (!updated[sourcePath]) return;
        let targetName = name;
        let i = 1;
        while (newChildren.includes(targetName)) {
          i += 1;
          targetName = `${name} Copy ${i}`;
        }
        const targetPath = fullPath(currentPath, targetName);
        updated[targetPath] = { ...updated[sourcePath], modified: Date.now() };
        newChildren.push(targetName);

        if (clipboard.mode === 'cut') {
          delete updated[sourcePath];
          updated[currentPath] = {
            ...updated[currentPath],
            children: updated[currentPath].children.filter((child) => child !== name),
          };
        }
      });

      updated[currentPath] = { ...updated[currentPath], children: newChildren, modified: Date.now() };
      return updated;
    });

    if (clipboard.mode === 'cut') {
      setClipboard(null);
      setSelection([]);
    }
  };

  const toggleSelect = (event, name) => {
    if (event.shiftKey && currentItems.length) {
      const start = currentItems.findIndex((item) => item.name === selection.at(-1));
      const end = currentItems.findIndex((item) => item.name === name);
      const [a, b] = [Math.min(start, end), Math.max(start, end)];
      setSelection(currentItems.slice(a, b + 1).map((item) => item.name));
      return;
    }
    if (event.ctrlKey || event.metaKey) {
      setSelection((prev) => (prev.includes(name) ? prev.filter((x) => x !== name) : [...prev, name]));
      return;
    }
    setSelection([name]);
  };

  const openItem = (item) => {
    if (item.type === 'folder') {
      pushHistory(item.path);
    } else {
      setRecent((prev) => [item.path, ...prev.filter((x) => x !== item.path)].slice(0, 8));
    }
  };

  const openNewTab = (path = currentPath) => {
    const id = Date.now();
    setTabs((prev) => [...prev, { id, path, history: [path], index: 0 }]);
    setActiveTabId(id);
    setSelection([]);
  };

  useEffect(() => {
    const onKey = (event) => {
      if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === 'n') {
        event.preventDefault();
        newFolder();
      }
      if (event.key === 'F2') {
        event.preventDefault();
        renameSelected();
      }
      if (event.key === 'Delete' && event.shiftKey) {
        event.preventDefault();
        deleteSelected(true);
      }
      if (event.key === 'Delete' && !event.shiftKey) {
        event.preventDefault();
        deleteSelected(false);
      }
      if (event.ctrlKey && event.key.toLowerCase() === 'c') copyOrCut('copy');
      if (event.ctrlKey && event.key.toLowerCase() === 'x') copyOrCut('cut');
      if (event.ctrlKey && event.key.toLowerCase() === 'v') pasteClipboard();
      if (event.ctrlKey && event.key.toLowerCase() === 't') {
        event.preventDefault();
        openNewTab();
      }
      if (event.ctrlKey && event.key.toLowerCase() === 'w') {
        event.preventDefault();
        if (tabs.length > 1) {
          const nextTabs = tabs.filter((tab) => tab.id !== activeTabId);
          setTabs(nextTabs);
          setActiveTabId(nextTabs[0].id);
        }
      }
      if (event.key === 'F5') event.preventDefault();
      if (event.altKey && event.key === 'ArrowUp') pushHistory(getParentPath(currentPath));
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const breadcrumbs = currentPath.split('/').filter(Boolean);

  return (
    <div className="h-screen bg-slate-100 text-slate-900 dark:bg-slate-900 dark:text-slate-100">
      <header className="flex items-center gap-2 border-b border-slate-300 bg-white p-3 dark:border-slate-700 dark:bg-slate-800">
        <button onClick={() => navigateHistory(-1)} className="rounded p-2 hover:bg-slate-100 dark:hover:bg-slate-700"><ArrowLeft size={16} /></button>
        <button onClick={() => navigateHistory(1)} className="rounded p-2 hover:bg-slate-100 dark:hover:bg-slate-700"><ArrowRight size={16} /></button>
        <button onClick={() => pushHistory(getParentPath(currentPath))} className="rounded p-2 hover:bg-slate-100 dark:hover:bg-slate-700"><ArrowUp size={16} /></button>
        <button onClick={() => setTree((prev) => ({ ...prev }))} className="rounded p-2 hover:bg-slate-100 dark:hover:bg-slate-700"><RefreshCw size={16} /></button>

        <div className="flex flex-1 items-center gap-1 rounded border border-slate-300 px-2 py-1 dark:border-slate-600">
          <button className="rounded px-2 py-1 hover:bg-slate-200 dark:hover:bg-slate-700" onClick={() => pushHistory('/')}><Home size={14} /></button>
          <span>/</span>
          {breadcrumbs.map((crumb, index) => {
            const path = `/${breadcrumbs.slice(0, index + 1).join('/')}`;
            return (
              <button key={path} className="rounded px-2 py-1 hover:bg-slate-200 dark:hover:bg-slate-700" onClick={() => pushHistory(path)}>
                {crumb}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 rounded border border-slate-300 px-2 py-1 dark:border-slate-600">
          <Search size={16} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="w-52 bg-transparent text-sm outline-none"
            placeholder="Search in current folder"
          />
        </div>

        <button onClick={() => setDarkMode((d) => !d)} className="rounded p-2 hover:bg-slate-100 dark:hover:bg-slate-700">
          {darkMode ? <Sun size={16} /> : <Moon size={16} />}
        </button>
      </header>

      <div className="flex border-b border-slate-300 bg-slate-50 px-3 dark:border-slate-700 dark:bg-slate-800/60">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTabId(tab.id)}
            className={`mr-2 rounded-t px-3 py-2 text-sm ${tab.id === activeTabId ? 'bg-white dark:bg-slate-800' : 'opacity-70'}`}
          >
            {tab.path}
          </button>
        ))}
        <button onClick={() => openNewTab()} className="rounded px-3 py-2 text-sm hover:bg-slate-200 dark:hover:bg-slate-700">+ Tab</button>
      </div>

      <div className="flex h-[calc(100vh-97px)]">
        <aside className="w-72 overflow-auto border-r border-slate-300 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-800">
          <h2 className="mb-2 font-semibold">Quick Access</h2>
          {quickAccess.map((path) => (
            <div key={path} className="mb-1 flex items-center justify-between gap-2">
              <button onClick={() => pushHistory(path)} className="flex items-center gap-2 hover:underline"><Folder size={15} />{path}</button>
            </div>
          ))}

          <h2 className="mb-2 mt-4 font-semibold">This PC</h2>
          {['/Home', '/Documents', '/Pictures', '/Downloads'].map((path) => (
            <button key={path} onClick={() => pushHistory(path)} className="mb-1 flex w-full items-center gap-2 rounded px-1 py-1 hover:bg-slate-100 dark:hover:bg-slate-700">
              <Folder size={15} /> {path.replace('/', '')}
            </button>
          ))}

          <h2 className="mb-2 mt-4 font-semibold">Network</h2>
          <button onClick={() => pushHistory('/Network')} className="mb-1 flex w-full items-center gap-2 rounded px-1 py-1 hover:bg-slate-100 dark:hover:bg-slate-700">🌐 Browse Network</button>

          <h2 className="mb-2 mt-4 font-semibold">Recent</h2>
          {recent.map((entry) => (
            <div key={entry} className="truncate text-xs text-slate-500 dark:text-slate-400">{entry}</div>
          ))}
        </aside>

        <main className="flex-1 overflow-auto p-3">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <button onClick={newFolder} className="flex items-center gap-1 rounded border px-2 py-1 text-sm"><FolderPlus size={14} /> New Folder</button>
            <button onClick={renameSelected} className="rounded border px-2 py-1 text-sm">Rename</button>
            <button onClick={() => deleteSelected(false)} className="flex items-center gap-1 rounded border px-2 py-1 text-sm"><Trash2 size={14} /> Delete</button>
            <button onClick={() => copyOrCut('copy')} className="flex items-center gap-1 rounded border px-2 py-1 text-sm"><Copy size={14} /> Copy</button>
            <button onClick={() => copyOrCut('cut')} className="rounded border px-2 py-1 text-sm">Cut</button>
            <button onClick={pasteClipboard} className="rounded border px-2 py-1 text-sm">Paste</button>
            <button onClick={() => setQuickAccess((prev) => (prev.includes(currentPath) ? prev : [...prev, currentPath]))} className="flex items-center gap-1 rounded border px-2 py-1 text-sm"><Pin size={14} /> Pin folder</button>

            <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} className="rounded border px-2 py-1 text-sm">
              <option value="name">Sort: Name</option>
              <option value="date">Sort: Date</option>
              <option value="size">Sort: Size</option>
              <option value="type">Sort: Type</option>
            </select>
            <label className="text-sm"><input type="checkbox" checked={groupByType} onChange={(e) => setGroupByType(e.target.checked)} /> Group by type</label>
            <select value={view} onChange={(event) => setView(event.target.value)} className="rounded border px-2 py-1 text-sm">
              {views.map((v) => <option key={v}>{v}</option>)}
            </select>
            <label className="text-sm"><input type="checkbox" checked={showExtensions} onChange={(e) => setShowExtensions(e.target.checked)} /> Extensions</label>
            <label className="text-sm"><input type="checkbox" checked={showHidden} onChange={(e) => setShowHidden(e.target.checked)} /> Hidden</label>
            <label className="text-sm"><input type="checkbox" checked={showPreview} onChange={(e) => setShowPreview(e.target.checked)} /> Preview pane</label>
          </div>

          <div className="grid grid-cols-12 gap-3">
            <section className={`${showPreview ? 'col-span-9' : 'col-span-12'} rounded border bg-white dark:bg-slate-800`}>
              <div className="grid grid-cols-12 border-b px-2 py-2 text-xs font-semibold uppercase text-slate-500 dark:border-slate-700">
                <div className="col-span-5">Name ({view})</div>
                <div className="col-span-2">Type</div>
                <div className="col-span-2">Size</div>
                <div className="col-span-3">Date modified</div>
              </div>

              {(groupByType ? ['folder', 'file'] : ['all']).map((group) => {
                const grouped = group === 'all' ? currentItems : currentItems.filter((item) => item.type === group);
                if (!grouped.length) return null;
                return (
                  <div key={group}>
                    {group !== 'all' && <div className="px-2 py-1 text-xs font-semibold uppercase text-slate-400">{group}s</div>}
                    {grouped.map((item) => (
                      <button
                        key={item.path}
                        onClick={(event) => toggleSelect(event, item.name)}
                        onDoubleClick={() => openItem(item)}
                        className={`grid w-full grid-cols-12 px-2 py-2 text-left text-sm hover:bg-slate-100 dark:hover:bg-slate-700 ${selection.includes(item.name) ? 'bg-blue-100 dark:bg-blue-900/40' : ''}`}
                      >
                        <div className="col-span-5 flex items-center gap-2 truncate"><Folder size={15} /> {showExtensions ? item.name : item.name.replace(/\.[^/.]+$/, '')}</div>
                        <div className="col-span-2 uppercase">{item.type === 'folder' ? 'Folder' : item.extension}</div>
                        <div className="col-span-2">{item.type === 'folder' ? '--' : formatSize(item.size)}</div>
                        <div className="col-span-3">{new Date(item.modified).toLocaleString()}</div>
                      </button>
                    ))}
                  </div>
                );
              })}
            </section>

            {showPreview && (
              <aside className="col-span-3 rounded border bg-white p-3 text-sm dark:bg-slate-800">
                <h3 className="mb-2 font-semibold">Preview / Details</h3>
                {!selection.length && <p className="text-slate-500">Select an item to preview metadata, tags, ratings, and properties.</p>}
                {selection.length > 0 && (
                  <div>
                    <p className="font-semibold">{selection[0]}</p>
                    <p className="text-xs text-slate-500">Simulated properties editor, version history, permissions, and cloud actions can be wired to an Electron/Tauri backend.</p>
                  </div>
                )}
              </aside>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
