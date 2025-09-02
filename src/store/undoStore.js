import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { callGeminiApi } from '../api/mockGeminiApi';

// ---------- CUSTOM UNDO/REDO STORE ----------

const MAX_HISTORY = 50;

const initialState = {
  editor: {
    image: null,
    rotation: 0,
    brightness: 1,
    contrast: 1,
    isCropping: false,
    isMasking: false,
    maskData: null,
  },
  merge: {
    mainImage: null,
    styleImage: null,
    mergedImage: null,
  },
  isLoading: false,
  currentMode: 'editor',
  // internal flag: true while user is dragging a filter slider so we snapshot only once
  isAdjustingFilter: false,
};

const createSnapshot = (state) => JSON.parse(JSON.stringify({
  editor: state.editor,
  merge: state.merge,
  currentMode: state.currentMode,
}));

const useUndoStore = create(
  immer((set, get) => ({
    ...initialState,
    past: [],
    future: [],

    // --------- HISTORY HELPERS ---------
    _pushSnapshot: () => {
      const snapshot = createSnapshot(get());
      set(state => {
        state.past.push(snapshot);
        if (state.past.length > MAX_HISTORY) state.past.shift();
        state.future = [];
      });
    },

    undo: () => {
      set(state => {
        if (state.past.length === 0) return;
        const snapshot = state.past.pop();
        const currentSnap = createSnapshot(get());
        state.future.push(currentSnap);
        // restore snapshot
        state.editor = snapshot.editor;
        state.merge = snapshot.merge;
        state.currentMode = snapshot.currentMode;
      });
    },

    redo: () => {
      set(state => {
        if (state.future.length === 0) return;
        const snapshot = state.future.pop();
        const currentSnap = createSnapshot(get());
        state.past.push(currentSnap);
        // restore snapshot
        state.editor = snapshot.editor;
        state.merge = snapshot.merge;
        state.currentMode = snapshot.currentMode;
      });
    },

    // --------- EDITOR ACTIONS ---------
    setImage: (imageUrl) => {
      get()._pushSnapshot();
      set(state => {
        state.editor = { ...initialState.editor, image: imageUrl };
      });
    },

    setRotation: (newRotation) => {
      get()._pushSnapshot();
      set(state => { state.editor.rotation = newRotation; });
    },

    applyCrop: (newImageUrl) => {
      get()._pushSnapshot();
      set(state => {
        state.editor.image = newImageUrl;
        state.editor.isCropping = false;
      });
    },

    setMergeImages: (mainImage, styleImage) => {
      get()._pushSnapshot();
      set(state => {
        state.merge.mainImage = mainImage;
        state.merge.styleImage = styleImage;
        state.merge.mergedImage = null;
      });
    },

    performAiEdit: async (prompt) => {
      const { editor } = get();
      if (!editor.image) return;
      get()._pushSnapshot();
      set(state => { state.isLoading = true; });
      const newImageUrl = await callGeminiApi(prompt, editor.image, editor.maskData);
      set(state => {
        state.editor.image = newImageUrl;
        state.editor.isMasking = false;
        state.editor.maskData = null;
        state.isLoading = false;
      });
    },

    performMerge: async () => {
      const { merge } = get();
      if (!merge.mainImage || !merge.styleImage) return;
      get()._pushSnapshot();
      set(state => { state.isLoading = true; });
      const newImageUrl = await callGeminiApi("Merge these images", merge.mainImage, merge.styleImage);
      set(state => {
        state.merge.mergedImage = newImageUrl;
        state.merge.mainImage = null;
        state.merge.styleImage = null;
        state.isLoading = false;
      });
    },

    adjustFilter: (filter, value) => {
      // On first change during a drag, push a single snapshot, then keep updating
      const { isAdjustingFilter } = get();
      if (!isAdjustingFilter) {
        get()._pushSnapshot();
        set(state => { state.isAdjustingFilter = true; });
      }
      set(state => { state.editor[filter] = value; });
    },

    recordFilterAdjustment: () => {
      // End of drag: allow a new snapshot on next adjustment
      set(state => { state.isAdjustingFilter = false; });
    },

    toggleCropping: (isCropping) => {
      get()._pushSnapshot();
      set(state => {
        state.editor.isCropping = isCropping;
        if (isCropping) state.editor.isMasking = false;
      });
    },

    toggleMasking: (isMasking) => {
      get()._pushSnapshot();
      set(state => {
        state.editor.isMasking = isMasking;
        if (isMasking) state.editor.isCropping = false;
      });
    },

    setMaskData: (maskData) => {
      set(state => { state.editor.maskData = maskData; });
    },

    setMode: (mode) => {
      set(state => { state.currentMode = mode; });
    },
  }))
);

export default useUndoStore;
