/** localStorage key for the "A+" larger-text switch (same key the first site used). */
export const TEXT_SIZE_KEY = "uzBig"

/** Runs before the first paint so a saved choice never flashes at normal size. */
export const textSizeScript = `try{if(localStorage.getItem('${TEXT_SIZE_KEY}'))document.documentElement.classList.add('bigtext')}catch(e){}`
