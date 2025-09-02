import { create } from 'zustand';
import { callGeminiApi } from '../api/mockGeminiApi';

const initialState = {
  image: null,
  rotation: 0,
  brightness: 1,
  contrast: 1,
  isCropping: false,
  isMasking: false,
  maskData: null,
  isLoading: false,
};

const useUndoStore = create((set, get) => ({
  past: [],
  present: initialState,
  future: [],

  // The main setter that records history
  setWithHistory: (update, actionName) => {
    set(state => ({
      past: [...state.past, { ...state.present, actionName }],
      present: { ...state.present, ...update },
      future: [],
    }));
  },

  // Undo action
  undo: () => set(state => {
    if (state.past.length === 0) return {};
    const previous = state.past[state.past.length - 1];
    const newPast = state.past.slice(0, state.past.length - 1);
    return {
      past: newPast,
      present: previous,
      future: [state.present, ...state.future],
    };
  }),

  // Redo action
  redo: () => set(state => {
    if (state.future.length === 0) return {};
    const next = state.future[0];
    const newFuture = state.future.slice(1);
    return {
      past: [...state.past, state.present],
      present: next,
      future: newFuture,
    };
  }),

  // --- Actions that create an undo state ---
  setImage: (imageUrl) => get().setWithHistory({ image: imageUrl, rotation: 0, brightness: 1, contrast: 1, isMasking: false, maskData: null }, "Image Uploaded"),
  setRotation: (newRotation) => get().setWithHistory({ rotation: newRotation }, "Rotated"),
  applyCrop: (newImageUrl) => get().setWithHistory({ image: newImageUrl }, "Image Cropped"),

  performAiEdit: async (prompt) => {
    const { image, maskData } = get().present;
    if (!image) return;

    set(state => ({ present: { ...state.present, isLoading: true } }));
    const newImageUrl = await callGeminiApi(prompt, image, maskData);
    get().setWithHistory({ image: newImageUrl, isMasking: false, maskData: null }, `AI Edit: ${prompt}`);
    set(state => ({ present: { ...state.present, isLoading: false } }));
  },

  // --- Actions that do NOT create an undo state immediately ---
  adjustFilter: (filter, value) => set(state => ({ present: { ...state.present, [filter]: value } })),
  recordFilterAdjustment: () => set(state => {
    const lastPastState = state.past[state.past.length - 1];
    if (lastPastState && JSON.stringify(lastPastState) === JSON.stringify(state.present)) {
      return {};
    }
    return {
      past: [...state.past, { ...state.present, actionName: "Filter Adjusted" }],
      future: [],
    };
  }),

  // --- Transient UI state actions (not undoable) ---
  toggleCropping: (isCropping) => set(state => ({ present: { ...state.present, isCropping, isMasking: false } })),
  toggleMasking: (isMasking) => set(state => ({ present: { ...state.present, isMasking, isCropping: false } })),
  setMaskData: (maskData) => set(state => ({ present: { ...state.present, maskData } })),
}));

export default useUndoStore;
