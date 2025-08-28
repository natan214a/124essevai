// Configuração do Firebase - COLE SUAS CREDENCIAIS AQUI
const firebaseConfig = {
  apiKey: "AIzaSyDaAIuIIQRKj2MFjA6KKnRbZxd106GC0A4",
  authDomain: "testmsg-9bc0b.firebaseapp.com",
  projectId: "testmsg-9bc0b",
  storageBucket: "testmsg-9bc0b.firebasestorage.app",
  messagingSenderId: "207775061836",
  appId: "1:207775061836:web:9f3c4ce3c43f2f5115a1e9"
};

// Inicializa o Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

// Lista de usuários
const USUARIOS = {
    "joaopedro": "123",
    "rikelme": "123",
    "rycharlison": "123",
    "gabriel": "123",
    "marcos": "123",
    "henrique": "123"
};

// Estado do usuário
let estadoUsuario = {
    usuarioAtual: null
};

// Referência para a coleção de mensagens
const mensagensRef = db.collection("mensagens");

// Inicialização
document.addEventListener('DOMContentLoaded', function() {
    verificarLogin();
    
    document.getElementById('chat-input').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            enviarMensagem();
        }
    });
});

// --- FUNÇÕES DE LOGIN --- //
function verificarLogin() {
    const usuario = sessionStorage.getItem('usuarioDopamina');
    if (usuario && USUARIOS[usuario]) {
        estadoUsuario.usuarioAtual = usuario;
        document.getElementById('login-container').style.display = 'none';
        document.getElementById('app-container').style.display = 'block';
        document.getElementById('current-user').textContent = usuario;
        iniciarEscutaTempoReal();
    } else {
        document.getElementById('login-container').style.display = 'block';
        document.getElementById('app-container').style.display = 'none';
    }
}

function fazerLogin() {
    const usuarioSelect = document.getElementById('user-select');
    const passwordInput = document.getElementById('password-input');
    const usuario = usuarioSelect.value;
    const senha = passwordInput.value;

    if (!usuario) {
        document.getElementById('login-status').textContent = "Selecione um usuário!";
        return;
    }

    if (USUARIOS[usuario] === senha) {
        sessionStorage.setItem('usuarioDopamina', usuario);
        estadoUsuario.usuarioAtual = usuario;
        document.getElementById('login-container').style.display = 'none';
        document.getElementById('app-container').style.display = 'block';
        document.getElementById('current-user').textContent = usuario;
        iniciarEscutaTempoReal();
    } else {
        document.getElementById('login-status').textContent = "Senha incorreta!";
    }
}

function sair() {
    sessionStorage.removeItem('usuarioDopamina');
    location.reload();
}

// --- FUNÇÕES DO CHAT --- //
function iniciarEscutaTempoReal() {
    mensagensRef.orderBy("timestamp", "asc").onSnapshot((snapshot) => {
        const chatMessages = document.getElementById('chat-messages');
        chatMessages.innerHTML = '';

        snapshot.forEach((doc) => {
            const msg = doc.data();
            mostrarMensagemNaTela(msg);
        });
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }, (error) => {
        console.error("Erro ao escutar mensagens:", error);
    });
}

function mostrarMensagemNaTela(msg) {
    const chatMessages = document.getElementById('chat-messages');
    const div = document.createElement('div');
    div.className = 'chat-message';

    let tempoLegivel = "Agora mesmo";
    if (msg.timestamp) {
        tempoLegivel = msg.timestamp.toDate().toLocaleTimeString();
    }

    div.innerHTML = `
        <div>
            <span class="sender">${msg.usuario}:</span> 
            <span class="time">${tempoLegivel}</span>
        </div> 
        <div>${msg.texto}</div>
    `;
    chatMessages.appendChild(div);
}

function enviarMensagem() {
    const input = document.getElementById('chat-input');
    const texto = input.value.trim();
    
    if (!texto) return;

    mensagensRef.add({
        usuario: estadoUsuario.usuarioAtual,
        texto: texto,
        timestamp: firebase.firestore.FieldValue.serverTimestamp()
    })
    .then(() => {
        input.value = '';
    })
    .catch((error) => {
        console.error("Erro ao enviar mensagem: ", error);
        alert("Erro ao enviar mensagem!");
    });
}