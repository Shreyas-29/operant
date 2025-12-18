import { create } from 'zustand'

interface ModalStore {
    isCreateProjectModalOpen: boolean
    setCreateProjectModalOpen: (open: boolean) => void
    openCreateProjectModal: () => void
    closeCreateProjectModal: () => void
}

export const useModalStore = create<ModalStore>((set) => ({
    isCreateProjectModalOpen: false,
    setCreateProjectModalOpen: (open) => set({ isCreateProjectModalOpen: open }),
    openCreateProjectModal: () => set({ isCreateProjectModalOpen: true }),
    closeCreateProjectModal: () => set({ isCreateProjectModalOpen: false }),
}))
