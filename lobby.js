let cube = document.getElementById("cube");
let color = document.getElementById("color");

color.oninput = () => {
  cube.style.background = color.value;
  localStorage.setItem("color", color.value);
};

function play() {
  window.location.href = "game.html";
}