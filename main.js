"use strict";

const circle = document.getElementById("progressCircle");
const ring = document.getElementById("progressRing");
const wrapper = document.getElementById("progressWrapper");

const valueInput = document.getElementById("valueInput");

const animateToggle = document.getElementById("animateToggle");
const animateState = document.getElementById("animateState");

const hideToggle = document.getElementById("hideToggle");
const hideState = document.getElementById("hideState");

const RADIUS = 42;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
let animationInterval = null;

const state = {
  value: 70,
  animated: false,
  hidden: false,
  animationValue: 0,
  savedValue: 70,
};

function startAnimation() {

  if (animationInterval) {
    clearInterval(animationInterval);
    animationInterval = null;
  }

  state.animationValue = 0;
  
  render();

  setTimeout(() => {
    animationInterval = setInterval(() => {

      state.animationValue += 1;

      if (state.animationValue >= 100) {
        state.animationValue = 0;
      }
      
      render();
    }, 60); 
  }, 500)
}

function stopAnimation() {
  if (animationInterval) {
    clearInterval(animationInterval);
    animationInterval = null;
  }
  state.animationValue = 0;
}

function render() {
  
  const displayValue = state.animated ? state.animationValue : state.value;
  const clamped = Math.min(100, Math.max(0, displayValue));
  const offset = CIRCUMFERENCE - (clamped / 100) * CIRCUMFERENCE;
  
  circle.style.strokeDasharray = CIRCUMFERENCE;
  circle.style.strokeDashoffset = offset;

  const valueDisplay = document.getElementById("valueDisplay");
  if (valueDisplay) {
    valueDisplay.textContent = Math.round(clamped) + "%";
  }

  if (state.animated) {
    valueInput.disabled = true;
    valueInput.style.opacity = "0.5";
    valueInput.style.cursor = "not-allowed";
  } else {
    valueInput.disabled = false;
    valueInput.style.opacity = "1";
    valueInput.style.cursor = "text";
    valueInput.value = Math.round(state.value);
  }

  ring.classList.remove("animated");

  animateToggle.classList.toggle("active", state.animated);
  animateToggle.setAttribute("aria-checked", state.animated ? "true" : "false");
  animateState.textContent = state.animated ? "On" : "Off";

  wrapper.classList.toggle("hidden", state.hidden);
  hideToggle.classList.toggle("active", state.hidden);
  hideToggle.setAttribute("aria-checked", state.hidden ? "true" : "false");
  hideState.textContent = state.hidden ? "On" : "Off";
}

const ProgressAPI = {
  setValue(val) {
    if (state.animated) {
      return;
    }
    const num = Number(val);
    if (!isNaN(num)) {
      state.value = Math.min(100, Math.max(0, num));
      state.savedValue = state.value;
      valueInput.value = Math.round(state.value);
      render();
    }
  },

  setAnimated(flag) {
    const newState = !!flag;

    if (newState === state.animated) {
      return;
    }

    state.animated = newState;

    if (state.animated) {
      state.savedValue = state.value;
      startAnimation();
    } else {
      stopAnimation();
      state.value = state.savedValue;
      valueInput.value = Math.round(state.value);
      render();
    }
  },

  setHidden(flag) {
    state.hidden = !!flag;
    render();
  },

  getState() {
    return {
      value: state.value,
      animated: state.animated,
      hidden: state.hidden,
    };
  },
};

valueInput.addEventListener("input", function () {
  if (state.animated) {
    this.value = Math.round(state.value);
    return;
  }
  const val = parseFloat(this.value);
  if (!isNaN(val)) {
    ProgressAPI.setValue(val);
  }
});

animateToggle.addEventListener("click", function () {
  ProgressAPI.setAnimated(!state.animated);
});

hideToggle.addEventListener("click", function () {
  ProgressAPI.setHidden(!state.hidden);
});

state.savedValue = 70;
ProgressAPI.setValue(70);

window.ProgressAPI = ProgressAPI;
