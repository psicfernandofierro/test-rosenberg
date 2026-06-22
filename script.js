const API_URL = "https://script.google.com/macros/s/AKfycbwdLwH67Z3OiTzSgwKf_TMzhv3CjLJ_BZPHxqCz0muBchnH-zYsbzxTikYo0AWtfbyb/exec";

const items = [
  {
    titulo: "Me siento una persona tan valiosa como las otras.",
    invertido: false
  },
  {
    titulo: "Generalmente me inclino a pensar que soy un fracaso.",
    invertido: true
  },
  {
    titulo: "Creo que tengo algunas cualidades buenas.",
    invertido: false
  },
  {
    titulo: "Soy capaz de hacer las cosas tan bien como los demás.",
    invertido: false
  },
  {
    titulo: "Creo que no tengo mucho de lo que estar orgulloso.",
    invertido: true
  },
  {
    titulo: "Tengo una actitud positiva hacia mí mismo.",
    invertido: false
  },
  {
    titulo: "En general me siento satisfecho conmigo mismo.",
    invertido: false
  },
  {
    titulo: "Me gustaría tener más respeto por mí mismo.",
    invertido: true
  },
  {
    titulo: "Realmente me siento inútil en algunas ocasiones.",
    invertido: true
  },
  {
    titulo: "A veces pienso que no sirvo para nada.",
    invertido: true
  }
];

const opciones = [
  { texto: "Muy de acuerdo", valor: 4 },
  { texto: "De acuerdo", valor: 3 },
  { texto: "En desacuerdo", valor: 2 },
  { texto: "Muy en desacuerdo", valor: 1 }
];

const contenedor = document.getElementById("items");

items.forEach((item, index) => {
  const numero = index + 1;

  let html = `
    <div class="item">
      <h4>${numero}. ${item.titulo}</h4>
  `;

  opciones.forEach((opcion) => {
    html += `
      <label>
        <input type="radio" name="item${numero}" value="${opcion.valor}">
        ${opcion.texto}
      </label>
    `;
  });

  html += `</div>`;
  contenedor.innerHTML += html;
});

const canvas = document.getElementById("firma");
const ctx = canvas.getContext("2d");
let dibujando = false;

function ajustarCanvas() {
  canvas.width = canvas.offsetWidth;
  canvas.height = 180;
}

ajustarCanvas();
window.addEventListener("resize", ajustarCanvas);

function obtenerPosicion(e) {
  const rect = canvas.getBoundingClientRect();
  const punto = e.touches ? e.touches[0] : e;

  return {
    x: punto.clientX - rect.left,
    y: punto.clientY - rect.top
  };
}

function iniciarFirma(e) {
  e.preventDefault();
  dibujando = true;

  const pos = obtenerPosicion(e);
  ctx.beginPath();
  ctx.moveTo(pos.x, pos.y);
}

function dibujarFirma(e) {
  if (!dibujando) return;

  e.preventDefault();

  const pos = obtenerPosicion(e);
  ctx.lineWidth = 2;
  ctx.lineCap = "round";
  ctx.strokeStyle = "#000";
  ctx.lineTo(pos.x, pos.y);
  ctx.stroke();
}

function finalizarFirma() {
  dibujando = false;
}

canvas.addEventListener("mousedown", iniciarFirma);
canvas.addEventListener("mousemove", dibujarFirma);
canvas.addEventListener("mouseup", finalizarFirma);
canvas.addEventListener("mouseleave", finalizarFirma);

canvas.addEventListener("touchstart", iniciarFirma);
canvas.addEventListener("touchmove", dibujarFirma);
canvas.addEventListener("touchend", finalizarFirma);

function limpiarFirma() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function validarFirma() {
  const pixeles = ctx.getImageData(0, 0, canvas.width, canvas.height).data;

  for (let i = 3; i < pixeles.length; i += 4) {
    if (pixeles[i] !== 0) {
      return true;
    }
  }

  return false;
}

function calcularPuntaje(valor, invertido) {
  valor = Number(valor);

  if (invertido) {
    return 5 - valor;
  }

  return valor;
}

function interpretarPuntaje(puntaje) {
  if (puntaje >= 30) return "Autoestima elevada";
  if (puntaje >= 26) return "Autoestima media";
  return "Autoestima baja";
}

async function enviarFormulario() {
  const nombre = document.getElementById("nombre").value.trim();
  const email = document.getElementById("email").value.trim();
  const edad = document.getElementById("edad").value.trim();
  const pais = document.getElementById("pais").value.trim();
  const consentimiento = document.getElementById("consentimiento").checked;

  if (!nombre || !email || !edad || !pais) {
    alert("Por favor complete todos los datos del paciente.");
    return;
  }

  if (!consentimiento) {
    alert("Debe aceptar el consentimiento informado.");
    return;
  }

  const respuestas = [];
  let puntaje = 0;

  for (let i = 1; i <= items.length; i++) {
    const seleccion = document.querySelector(`input[name="item${i}"]:checked`);

    if (!seleccion) {
      alert(`Debe responder el ítem ${i}.`);
      return;
    }

    const valorOriginal = Number(seleccion.value);
    const valorCalculado = calcularPuntaje(valorOriginal, items[i - 1].invertido);

    respuestas.push(valorOriginal);
    puntaje += valorCalculado;
  }

  if (!validarFirma()) {
    alert("Debe registrar la firma del paciente.");
    return;
  }

  const datos = {
    nombre,
    email,
    edad,
    pais,
    puntaje,
    nivel: interpretarPuntaje(puntaje),
    respuestas,
    firmaBase64: canvas.toDataURL("image/png")
  };

  try {
    await fetch(API_URL, {
      method: "POST",
      mode: "no-cors",
      body: JSON.stringify(datos)
    });

    document.getElementById("formulario").style.display = "none";
    document.getElementById("gracias").style.display = "block";

  } catch (error) {
    alert("No se pudo enviar la evaluación. Intente nuevamente.");
    console.error(error);
  }
}