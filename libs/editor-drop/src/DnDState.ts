export interface DndState {
  isDragging: boolean;
}

export const createDndState = (): DndState => ({
  isDragging: false,
});
