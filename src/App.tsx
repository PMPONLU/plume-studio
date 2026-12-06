import { useEffect } from 'react'
import { EditorCanvas } from './components/canvas/EditorCanvas'
import { PresentationModal } from './components/canvas/PresentationModal'
import { HomeHub } from './components/home/HomeHub'
import { LeftSidebar } from './components/layout/LeftSidebar'
import { RightSidebar } from './components/layout/RightSidebar'
import { TopBar } from './components/layout/TopBar'
import { useEditorStore } from './store/useEditorStore'

export function App() {
  const appView = useEditorStore((s) => s.appView)
  const selectedId = useEditorStore((s) => s.selectedId)
  const editingTextId = useEditorStore((s) => s.editingTextId)
  const selectElement = useEditorStore((s) => s.selectElement)
  const deleteSelected = useEditorStore((s) => s.deleteSelected)
  const duplicateElement = useEditorStore((s) => s.duplicateElement)
  const copySelected = useEditorStore((s) => s.copySelected)
  const pasteClipboard = useEditorStore((s) => s.pasteClipboard)
  const undo = useEditorStore((s) => s.undo)
  const redo = useEditorStore((s) => s.redo)

  useEffect(() => {
    if (appView !== 'editor') return

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      const isEditableField =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)

      if (isEditableField || editingTextId) {
        return
      }

      if (e.key === 'Escape' && selectedId) {
        e.preventDefault()
        selectElement(null)
        return
      }

      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault()
        deleteSelected()
        return
      }

      const isMod = e.ctrlKey || e.metaKey
      if (!isMod) return

      const key = e.key.toLowerCase()
      if (key === 'z') {
        e.preventDefault()
        if (e.shiftKey) {
          redo()
        } else {
          undo()
        }
      } else if (key === 'y') {
        e.preventDefault()
        redo()
      } else if (key === 'c') {
        e.preventDefault()
        copySelected()
      } else if (key === 'v') {
        e.preventDefault()
        pasteClipboard()
      } else if (key === 'd' && selectedId) {
        e.preventDefault()
        duplicateElement(selectedId)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [
    appView,
    selectedId,
    editingTextId,
    selectElement,
    deleteSelected,
    duplicateElement,
    copySelected,
    pasteClipboard,
    undo,
    redo,
  ])

  if (appView === 'home') {
    return <HomeHub />
  }

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-[#EFF0F4] text-[#1D1D1F]">
      <TopBar />
      <div className="flex-1 min-h-0 flex overflow-hidden">
        <LeftSidebar />
        <EditorCanvas />
        <RightSidebar />
      </div>
      {appView === 'present' && <PresentationModal />}
    </div>
  )
}

export default App
