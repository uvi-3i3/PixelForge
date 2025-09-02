import { create } from 'zustand';

const createHistoryEntry = (name, state) => {
  const { history, ...restOfState } = state;
  return { name, state: restOfState };
};

const useHistoryStore = create((set, get) => ({
  // --- STATE ---
  image: null,
  rotation: 0,
  brightness: 1,
  contrast: 1,
  isCropping: false,
  history: [],

  // --- ACTIONS ---
  setImage: (imageUrl) => set(state => {
    const newState = {
      ...state,
      image: imageUrl,
      rotation: 0,
      brightness: 1,
      contrast: 1,
      isCropping: false,
    };
    return { ...newState, history: [createHistoryEntry("Image Uploaded", newState)] };
  }),

  setRotation: (newRotation, direction) => set(state => {
    const name = `Rotated ${direction}`;
    const newState = { ...state, rotation: newRotation };
    return { ...newState, history: [...state.history, createHistoryEntry(name, newState)] };
  }),

  adjustFilter: (filter, value) => set({ [filter]: value }),

  recordFilterAdjustment: (filter) => set(state => {
    const name = `${filter.charAt(0).toUpperCase() + filter.slice(1)} Adjusted`;
    const lastEntry = state.history[state.history.length - 1];
    if (lastEntry && lastEntry.name === name && lastEntry.state[filter] === state[filter]) {
      return {};
    }
    const newState = { ...state };
    return { history: [...state.history, createHistoryEntry(name, newState)] };
  }),

  // This is now a non-destructive jump
  jumpToState: (index) => set(state => {
    const targetState = state.history[index]?.state;
    return targetState ? { ...targetState } : {};
  }),

  // New action to delete a history entry
  deleteHistoryEntry: (indexToDelete) => set(state => {
    const newHistory = state.history.filter((_, i) => i !== indexToDelete);
    return { history: newHistory };
  }),

  // Actions for cropping
  toggleCropping: (isCropping) => set({ isCropping }),

  applyCrop: (newImageUrl) => set(state => {
    const name = "Image Cropped";
    const newState = { ...state, image: newImageUrl, isCropping: false };
    return { ...newState, history: [...state.history, createHistoryEntry(name, newState)] };
  }),
}));

export default useHistoryStore;