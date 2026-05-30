// Objeto global para almacenar las cartas
const CARTAS = {};

// Función para crear cartas
function crearCarta(id, nombre, tipo, imagenFrontal, imagenReverso, descripcion, mecanica, efecto) {
    CARTAS[id] = {
        id,
        nombre,
        tipo,
        imagenFrontal,
        imagenReverso,
        descripcion,
        mecanica,
        efecto
    };
}

// Definir efectos para cada tipo de carta
function efectoOrgano(card, jugador) {
    if (jugador === 'player') {
        Juego.playerBoard.push({ card, estado: 'sano' });
        Juego.playerHand = Juego.playerHand.filter(c => c.id !== card.id);
        Juego.messagesDiv.textContent = `Colocaste ${card.nombre} en tu tablero.`;
    } else {
        Juego.aiBoard.push({ card, estado: 'sano' });
        Juego.aiHand = Juego.aiHand.filter(c => c.id !== card.id);
    }
}

function efectoVirus(card, jugador) {
    if (jugador === 'player') {
        if (Juego.aiBoard.length > 0) {
            Juego.enfermarOrgano(Juego.aiBoard, 0); // Enfermar el primer órgano del AI
            Juego.messagesDiv.textContent = `Enfermaste un órgano del AI con ${card.nombre}!`;
        } else {
            Juego.messagesDiv.textContent = `No hay órganos para enfermar con ${card.nombre}.`;
        }
    } else {
        if (Juego.playerBoard.length > 0) {
            Juego.enfermarOrgano(Juego.playerBoard, 0); // Enfermar el primer órgano del player
        }
    }
}

function efectoMedicina(card, jugador) {
    if (jugador === 'player') {
        if (Juego.playerBoard.length > 0) {
            Juego.curarOrgano(Juego.playerBoard, 0); // Curar el primer órgano propio
            Juego.messagesDiv.textContent = `Curaste un órgano con ${card.nombre}!`;
        } else {
            Juego.messagesDiv.textContent = `No hay órganos para curar con ${card.nombre}.`;
        }
    } else {
        if (Juego.aiBoard.length > 0) {
            Juego.curarOrgano(Juego.aiBoard, 0); // Curar el primer órgano del AI
        }
    }
}

function efectoParasito(card, jugador) {
    if (jugador === 'player') {
        if (Juego.aiBoard.length > 0) {
            Juego.aiBoard[0].estado = 'enfermo';
            Juego.aiBoard[0].parasito = true;
            Juego.messagesDiv.textContent = `Infectaste un órgano del AI con ${card.nombre}! Se expandirá si no se cura.`;
        } else {
            Juego.messagesDiv.textContent = `No hay órganos para infectar con ${card.nombre}.`;
        }
    } else {
        if (Juego.playerBoard.length > 0) {
            Juego.playerBoard[0].estado = 'enfermo';
            Juego.playerBoard[0].parasito = true;
        }
    }
}

function efectoPlaga(card, jugador) {
    if (jugador === 'player') {
        Juego.aiBoard.forEach(item => {
            if (item.estado !== 'inmunizado') {
                item.estado = 'enfermo';
            }
        });
        Juego.messagesDiv.textContent = `¡Plaga! Todos los órganos del AI están enfermos con ${card.nombre}!`;
    } else {
        Juego.playerBoard.forEach(item => {
            if (item.estado !== 'inmunizado') {
                item.estado = 'enfermo';
            }
        });
    }
}

function efectoTratamiento(card, jugador) {
    if (jugador === 'player') {
        let dado = 0;
        let nivel = 'normal';
        if (Juego.modoBuffetLibre) {
            dado = Juego.tirarDado();
            if (dado <= 3) nivel = 'leve';
            else if (dado <= 5) nivel = 'medio';
            else nivel = 'extremo';
            Juego.messagesDiv.textContent += ` Dado: ${dado} (${nivel}). `;
        }

        if (card.nombre === 'Robo de Órgano') {
            if (nivel === 'leve') {
                Juego.robarOrgano(Juego.aiBoard, Juego.playerBoard);
                Juego.messagesDiv.textContent += 'Robaste 1 órgano del AI!';
            } else if (nivel === 'medio') {
                Juego.robarOrgano(Juego.aiBoard, Juego.playerBoard);
                Juego.robarOrgano(Juego.aiBoard, Juego.playerBoard);
                Juego.messagesDiv.textContent += 'Robaste 2 órganos del AI!';
            } else if (nivel === 'extremo') {
                while (Juego.aiBoard.length > 0) {
                    Juego.robarOrgano(Juego.aiBoard, Juego.playerBoard);
                }
                Juego.messagesDiv.textContent += 'Robaste todos los órganos del AI!';
            } else {
                Juego.robarOrgano(Juego.aiBoard, Juego.playerBoard);
                Juego.messagesDiv.textContent += 'Robaste un órgano del AI!';
            }
        } else if (card.nombre === 'Ayuno') {
            if (nivel === 'leve') {
                Juego.bloquearTurno();
                Juego.messagesDiv.textContent += 'El AI pierde 1 turno!';
            } else if (nivel === 'medio') {
                Juego.bloquearTurno();
                Juego.skipTurn = true; // Para 2 turnos, pero simplificar
                Juego.messagesDiv.textContent += 'El AI pierde 2 turnos!';
            } else if (nivel === 'extremo') {
                Juego.bloquearTurno();
                Juego.skipTurn = true;
                Juego.skipTurn = true; // Simplificar
                Juego.messagesDiv.textContent += 'El AI pierde 3 turnos!';
            } else {
                Juego.bloquearTurno();
                Juego.messagesDiv.textContent += 'El AI pierde su próximo turno!';
            }
        } else if (card.nombre === 'Transplante') {
            if (nivel === 'leve') {
                if (Juego.playerBoard.length > 0) {
                    Juego.curarOrgano(Juego.playerBoard, 0);
                    Juego.messagesDiv.textContent += 'Curaste 1 órgano!';
                }
            } else if (nivel === 'medio') {
                for (let i = 0; i < 2 && i < Juego.playerBoard.length; i++) {
                    Juego.curarOrgano(Juego.playerBoard, i);
                }
                Juego.messagesDiv.textContent += 'Curaste 2 órganos!';
            } else if (nivel === 'extremo') {
                Juego.playerBoard.forEach((_, i) => Juego.curarOrgano(Juego.playerBoard, i));
                Juego.messagesDiv.textContent += 'Curaste todos tus órganos!';
            } else {
                if (Juego.playerBoard.length > 0) {
                    Juego.curarOrgano(Juego.playerBoard, 0);
                    Juego.messagesDiv.textContent += 'Transplantaste y curaste un órgano!';
                }
            }
        } else if (card.nombre === 'Comilón') {
            if (nivel === 'leve') {
                if (Juego.playerBoard.length > 0) {
                    Juego.inmunizarOrgano(Juego.playerBoard, 0);
                    Juego.messagesDiv.textContent += 'Inmunizaste 1 órgano!';
                }
            } else if (nivel === 'medio') {
                for (let i = 0; i < 2 && i < Juego.playerBoard.length; i++) {
                    Juego.inmunizarOrgano(Juego.playerBoard, i);
                }
                Juego.messagesDiv.textContent += 'Inmunizaste 2 órganos!';
            } else if (nivel === 'extremo') {
                Juego.playerBoard.forEach((_, i) => Juego.inmunizarOrgano(Juego.playerBoard, i));
                Juego.messagesDiv.textContent += 'Inmunizaste todos tus órganos!';
            } else {
                if (Juego.playerBoard.length > 0) {
                    Juego.inmunizarOrgano(Juego.playerBoard, 0);
                    Juego.messagesDiv.textContent += 'Inmunizaste un órgano!';
                }
            }
        } else if (card.nombre === 'Banquete') {
            if (nivel === 'leve') {
                Juego.intercambiarManos();
                Juego.messagesDiv.textContent += 'Intercambiaste manos con el AI!';
            } else if (nivel === 'medio') {
                if (Juego.aiHand.length > 0) {
                    const stolen = Juego.aiHand.shift();
                    Juego.playerHand.push(stolen);
                    Juego.messagesDiv.textContent += 'Robaste 1 carta de la mano del AI!';
                }
            } else if (nivel === 'extremo') {
                while (Juego.aiHand.length > 0) {
                    const stolen = Juego.aiHand.shift();
                    Juego.playerHand.push(stolen);
                }
                Juego.messagesDiv.textContent += 'Robaste todas las cartas de la mano del AI!';
            } else {
                Juego.intercambiarManos();
                Juego.messagesDiv.textContent += 'Intercambiaste manos con el AI!';
            }
        } else {
            Juego.messagesDiv.textContent += `Jugaste ${card.nombre}, efecto especial activado!`;
        }
    } else {
        // Para AI, simplificar efectos sin dado
        if (card.nombre === 'Robo de Órgano') {
            Juego.robarOrgano(Juego.playerBoard, Juego.aiBoard);
        } else if (card.nombre === 'Ayuno') {
            Juego.bloquearTurno();
        } // etc.
    }
}

// Crear las cartas usando la función
crearCarta(1, 'Boca', 'general', 'assets/cartas/carta1.png', 'assets/reverso/reverso.png', 'Órgano básico para comer.', 'Coloca en tu tablero para formar tu cuerpo.', efectoOrgano);
crearCarta(2, 'Boca', 'general', 'assets/cartas/carta2.png', 'assets/reverso/reverso.png', 'Órgano básico para comer.', 'Coloca en tu tablero para formar tu cuerpo.', efectoOrgano);
crearCarta(3, 'Estómago', 'general', 'assets/cartas/carta3.png', 'assets/reverso/reverso.png', 'Órgano para digerir.', 'Coloca en tu tablero para formar tu cuerpo.', efectoOrgano);
crearCarta(4, 'Estómago', 'general', 'assets/cartas/carta4.png', 'assets/reverso/reverso.png', 'Órgano para digerir.', 'Coloca en tu tablero para formar tu cuerpo.', efectoOrgano);
crearCarta(5, 'Intestinos', 'general', 'assets/cartas/carta5.png', 'assets/reverso/reverso.png', 'Órgano para absorber nutrientes.', 'Coloca en tu tablero para formar tu cuerpo.', efectoOrgano);
crearCarta(6, 'Intestinos', 'general', 'assets/cartas/carta6.png', 'assets/reverso/reverso.png', 'Órgano para absorber nutrientes.', 'Coloca en tu tablero para formar tu cuerpo.', efectoOrgano);
crearCarta(7, 'Hígado', 'general', 'assets/cartas/carta7.png', 'assets/reverso/reverso.png', 'Órgano para detoxificar.', 'Coloca en tu tablero para formar tu cuerpo.', efectoOrgano);
crearCarta(8, 'Hígado', 'general', 'assets/cartas/carta8.png', 'assets/reverso/reverso.png', 'Órgano para detoxificar.', 'Coloca en tu tablero para formar tu cuerpo.', efectoOrgano);
crearCarta(9, 'Páncreas', 'general', 'assets/cartas/carta9.png', 'assets/reverso/reverso.png', 'Órgano para regular azúcar.', 'Coloca en tu tablero para formar tu cuerpo.', efectoOrgano);
crearCarta(10, 'Páncreas', 'general', 'assets/cartas/carta10.png', 'assets/reverso/reverso.png', 'Órgano para regular azúcar.', 'Coloca en tu tablero para formar tu cuerpo.', efectoOrgano);

crearCarta(11, 'Indigestión', 'ataque', 'assets/cartas/carta11.png', 'assets/reverso/reverso.png', 'Virus que causa malestar estomacal.', 'Infecta un órgano del oponente.', efectoVirus);
crearCarta(12, 'Indigestión', 'ataque', 'assets/cartas/carta12.png', 'assets/reverso/reverso.png', 'Virus que causa malestar estomacal.', 'Infecta un órgano del oponente.', efectoVirus);
crearCarta(13, 'Alergia', 'ataque', 'assets/cartas/carta13.png', 'assets/reverso/reverso.png', 'Virus que causa reacciones alérgicas.', 'Infecta un órgano del oponente.', efectoVirus);
crearCarta(14, 'Alergia', 'ataque', 'assets/cartas/carta14.png', 'assets/reverso/reverso.png', 'Virus que causa reacciones alérgicas.', 'Infecta un órgano del oponente.', efectoVirus);
crearCarta(15, 'Intoxicación', 'ataque', 'assets/cartas/carta15.png', 'assets/reverso/reverso.png', 'Virus por comida en mal estado.', 'Infecta un órgano del oponente.', efectoVirus);
crearCarta(16, 'Intoxicación', 'ataque', 'assets/cartas/carta16.png', 'assets/reverso/reverso.png', 'Virus por comida en mal estado.', 'Infecta un órgano del oponente.', efectoVirus);
crearCarta(17, 'Obesidad', 'ataque', 'assets/cartas/carta17.png', 'assets/reverso/reverso.png', 'Virus por sobrepeso.', 'Infecta un órgano del oponente.', efectoVirus);
crearCarta(18, 'Obesidad', 'ataque', 'assets/cartas/carta18.png', 'assets/reverso/reverso.png', 'Virus por sobrepeso.', 'Infecta un órgano del oponente.', efectoVirus);
crearCarta(19, 'Diabetes', 'ataque', 'assets/cartas/carta19.png', 'assets/reverso/reverso.png', 'Virus por azúcar alta.', 'Infecta un órgano del oponente.', efectoVirus);
crearCarta(20, 'Diabetes', 'ataque', 'assets/cartas/carta20.png', 'assets/reverso/reverso.png', 'Virus por azúcar alta.', 'Infecta un órgano del oponente.', efectoVirus);

crearCarta(21, 'Antiácido', 'lucha', 'assets/cartas/carta21.png', 'assets/reverso/reverso.png', 'Medicina para acidez.', 'Cura un órgano infectado.', efectoMedicina);
crearCarta(22, 'Antiácido', 'lucha', 'assets/cartas/carta22.png', 'assets/reverso/reverso.png', 'Medicina para acidez.', 'Cura un órgano infectado.', efectoMedicina);
crearCarta(23, 'Antihistamínico', 'lucha', 'assets/cartas/carta23.png', 'assets/reverso/reverso.png', 'Medicina para alergias.', 'Cura un órgano infectado.', efectoMedicina);
crearCarta(24, 'Antihistamínico', 'lucha', 'assets/cartas/carta24.png', 'assets/reverso/reverso.png', 'Medicina para alergias.', 'Cura un órgano infectado.', efectoMedicina);
crearCarta(25, 'Desintoxicante', 'lucha', 'assets/cartas/carta25.png', 'assets/reverso/reverso.png', 'Medicina para intoxicaciones.', 'Cura un órgano infectado.', efectoMedicina);
crearCarta(26, 'Desintoxicante', 'lucha', 'assets/cartas/carta26.png', 'assets/reverso/reverso.png', 'Medicina para intoxicaciones.', 'Cura un órgano infectado.', efectoMedicina);
crearCarta(27, 'Dieta', 'lucha', 'assets/cartas/carta27.png', 'assets/reverso/reverso.png', 'Medicina para obesidad.', 'Cura un órgano infectado.', efectoMedicina);
crearCarta(28, 'Dieta', 'lucha', 'assets/cartas/carta28.png', 'assets/reverso/reverso.png', 'Medicina para obesidad.', 'Cura un órgano infectado.', efectoMedicina);
crearCarta(29, 'Insulina', 'lucha', 'assets/cartas/carta29.png', 'assets/reverso/reverso.png', 'Medicina para diabetes.', 'Cura un órgano infectado.', efectoMedicina);
crearCarta(30, 'Insulina', 'lucha', 'assets/cartas/carta30.png', 'assets/reverso/reverso.png', 'Medicina para diabetes.', 'Cura un órgano infectado.', efectoMedicina);

crearCarta(31, 'Robo de Órgano', 'buffet', 'assets/cartas/carta31.png', 'assets/reverso/reverso.png', 'Tratamiento para robar órganos.', 'Roba un órgano del oponente.', efectoTratamiento);
crearCarta(32, 'Robo de Órgano', 'buffet', 'assets/cartas/carta32.png', 'assets/reverso/reverso.png', 'Tratamiento para robar órganos.', 'Roba un órgano del oponente.', efectoTratamiento);
crearCarta(33, 'Transplante', 'buffet', 'assets/cartas/carta33.png', 'assets/reverso/reverso.png', 'Tratamiento para mover órganos.', 'Transplanta un órgano.', efectoTratamiento);
crearCarta(34, 'Transplante', 'buffet', 'assets/cartas/carta34.png', 'assets/reverso/reverso.png', 'Tratamiento para mover órganos.', 'Transplanta un órgano.', efectoTratamiento);
crearCarta(35, 'Comilón', 'buffet', 'assets/cartas/carta35.png', 'assets/reverso/reverso.png', 'Tratamiento para comer más.', 'Aumenta capacidad.', efectoTratamiento);
crearCarta(36, 'Comilón', 'buffet', 'assets/cartas/carta36.png', 'assets/reverso/reverso.png', 'Tratamiento para comer más.', 'Aumenta capacidad.', efectoTratamiento);
crearCarta(37, 'Ayuno', 'buffet', 'assets/cartas/carta37.png', 'assets/reverso/reverso.png', 'Tratamiento para ayunar.', 'Reduce necesidad.', efectoTratamiento);
crearCarta(38, 'Ayuno', 'buffet', 'assets/cartas/carta38.png', 'assets/reverso/reverso.png', 'Tratamiento para ayunar.', 'Reduce necesidad.', efectoTratamiento);
crearCarta(39, 'Banquete', 'buffet', 'assets/cartas/carta39.png', 'assets/reverso/reverso.png', 'Tratamiento para fiesta.', 'Efecto masivo.', efectoTratamiento);
crearCarta(40, 'Banquete', 'buffet', 'assets/cartas/carta40.png', 'assets/reverso/reverso.png', 'Tratamiento para fiesta.', 'Efecto masivo.', efectoTratamiento);

// Más cartas para llegar a 50
crearCarta(41, 'Boca', 'general', 'assets/cartas/carta41.png', 'assets/reverso/reverso.png', 'Órgano básico para comer.', 'Coloca en tu tablero para formar tu cuerpo.', efectoOrgano);
crearCarta(42, 'Indigestión', 'ataque', 'assets/cartas/carta42.png', 'assets/reverso/reverso.png', 'Virus que causa malestar estomacal.', 'Infecta un órgano del oponente.', efectoVirus);
crearCarta(43, 'Antiácido', 'lucha', 'assets/cartas/carta43.png', 'assets/reverso/reverso.png', 'Medicina para acidez.', 'Cura un órgano infectado.', efectoMedicina);
crearCarta(44, 'Robo de Órgano', 'buffet', 'assets/cartas/carta44.png', 'assets/reverso/reverso.png', 'Tratamiento para robar órganos.', 'Roba un órgano del oponente.', efectoTratamiento);
crearCarta(45, 'Estómago', 'general', 'assets/cartas/carta45.png', 'assets/reverso/reverso.png', 'Órgano para digerir.', 'Coloca en tu tablero para formar tu cuerpo.', efectoOrgano);
crearCarta(46, 'Alergia', 'ataque', 'assets/cartas/carta46.png', 'assets/reverso/reverso.png', 'Virus que causa reacciones alérgicas.', 'Infecta un órgano del oponente.', efectoVirus);
crearCarta(47, 'Antihistamínico', 'lucha', 'assets/cartas/carta47.png', 'assets/reverso/reverso.png', 'Medicina para alergias.', 'Cura un órgano infectado.', efectoMedicina);
crearCarta(48, 'Transplante', 'buffet', 'assets/cartas/carta48.png', 'assets/reverso/reverso.png', 'Tratamiento para mover órganos.', 'Transplanta un órgano.', efectoTratamiento);
crearCarta(49, 'Intestinos', 'general', 'assets/cartas/carta49.png', 'assets/reverso/reverso.png', 'Órgano para absorber nutrientes.', 'Coloca en tu tablero para formar tu cuerpo.', efectoOrgano);
crearCarta(50, 'Intoxicación', 'ataque', 'assets/cartas/carta50.png', 'assets/reverso/reverso.png', 'Virus por comida en mal estado.', 'Infecta un órgano del oponente.', efectoVirus);
crearCarta(51, 'Parásito', 'ataque', 'assets/cartas/carta51.png', 'assets/reverso/reverso.png', 'Parásito que infecta y se expande.', 'Infecta un órgano y se expande si no se cura.', efectoParasito);
crearCarta(52, 'Plaga', 'ataque', 'assets/cartas/carta52.png', 'assets/reverso/reverso.png', 'Plaga que infecta todos los órganos.', 'Enferma todos los órganos del oponente.', efectoPlaga);

// Motor de Juego
const Juego = {
    deck: [],
    discard: [],
    playerHand: [],
    aiHand: [],
    playerBoard: [], // Ahora: [{card, estado}]
    aiBoard: [], // Ahora: [{card, estado}]
    currentTurn: 'player',
    selectedCard: null,
    skipTurn: false,
    modoBuffetLibre: false,
    manoJugadorDiv: document.getElementById('mano-jugador-cards'),
    manoIaDiv: document.getElementById('mano-ia-cards'),
    playerOrgansDiv: document.getElementById('player-organs'),
    aiOrgansDiv: document.getElementById('ai-organs'),
    messagesDiv: document.getElementById('messages'),
    endTurnBtn: document.getElementById('end-turn'),
    modoBuffetBtn: document.getElementById('modo-buffet'),

    iniciar(mazo) {
        this.deck = [...mazo];
        this.barajar();
        this.playerHand = this.deck.splice(0, 3);
        this.aiHand = this.deck.splice(0, 3);
        this.currentTurn = 'player';
        this.render();
        this.messagesDiv.textContent = 'Tu turno. Selecciona una carta.';
    },

    barajar() {
        for (let i = this.deck.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.deck[i], this.deck[j]] = [this.deck[j], this.deck[i]];
        }
    },


    jugarCarta(id) {
        let hand = this.currentTurn === 'player' ? this.playerHand : this.aiHand;
        const cardIndex = hand.findIndex(c => c.id === id);
        if (cardIndex !== -1) {
            const card = hand.splice(cardIndex, 1)[0];
            card.efecto(card, this.currentTurn);
            this.discard.push(card);
            this.render();
            this.checkWin();
            this.cambiarTurno();
        }
    },

    cambiarTurno() {
        if (this.skipTurn) {
            this.skipTurn = false;
            return; // Salta el turno
        }
        this.currentTurn = this.currentTurn === 'player' ? 'ai' : 'player';
        // Expandir parásitos al inicio del turno del afectado
        if (this.currentTurn === 'player') {
            this.expandirParasitos(Juego.aiBoard);
        } else {
            this.expandirParasitos(Juego.playerBoard);
        }
        if (this.currentTurn === 'ai') {
            this.aiTurn();
        }
    },

    render() {
        this.renderHand();
        this.renderAiHand();
        this.renderBoard(this.playerBoard, this.playerOrgansDiv, 'frontal');
        this.renderBoard(this.aiBoard, this.aiOrgansDiv, 'reverso');
    },

    renderHand() {
        this.manoJugadorDiv.innerHTML = '';
        this.playerHand.forEach(card => {
            const cardDiv = document.createElement('div');
            cardDiv.classList.add('card');
            cardDiv.dataset.id = card.id;
            cardDiv.style.backgroundImage = `url('${card.imagenFrontal}')`;
            cardDiv.addEventListener('click', () => this.selectCard(card));
            this.manoJugadorDiv.appendChild(cardDiv);
        });
    },

    renderAiHand() {
        this.manoIaDiv.innerHTML = '';
        this.aiHand.forEach(card => {
            const cardDiv = document.createElement('div');
            cardDiv.classList.add('card');
            cardDiv.style.backgroundImage = `url('${card.imagenReverso}')`;
            // No clickable
            this.manoIaDiv.appendChild(cardDiv);
        });
    },

    renderBoard(board, div, tipo) {
        div.innerHTML = '';
        board.forEach(item => {
            const cardDiv = document.createElement('div');
            cardDiv.classList.add('card');
            const img = tipo === 'frontal' ? item.card.imagenFrontal : item.card.imagenReverso;
            cardDiv.style.backgroundImage = `url('${img}')`;
            // Visualizar estado
            if (item.estado === 'enfermo') {
                cardDiv.style.opacity = '0.5';
            } else if (item.estado === 'inmunizado') {
                cardDiv.style.border = '2px solid gold';
            }
            div.appendChild(cardDiv);
        });
    },

    selectCard(card) {
        if (this.currentTurn !== 'player') return;
        this.selectedCard = card;
        this.messagesDiv.textContent = `Seleccionaste: ${card.nombre}.`;
        this.jugarCarta(card.id);
    },

    aiTurn() {
        if (this.aiHand.length > 0) {
            const randomIndex = Math.floor(Math.random() * this.aiHand.length);
            const card = this.aiHand[randomIndex];
            this.jugarCarta(card.id);
        } else {
            this.cambiarTurno();
        }
    },

    // Mecánicas base
    enfermarOrgano(board, index) {
        if (board[index] && board[index].estado !== 'inmunizado') {
            board[index].estado = 'enfermo';
        }
    },

    curarOrgano(board, index) {
        if (board[index]) {
            board[index].estado = 'sano';
        }
    },

    inmunizarOrgano(board, index) {
        if (board[index]) {
            board[index].estado = 'inmunizado';
        }
    },

    robarOrgano(fromBoard, toBoard) {
        if (fromBoard.length > 0) {
            const stolen = fromBoard.shift();
            toBoard.push(stolen);
        }
    },

    intercambiarManos() {
        [this.playerHand, this.aiHand] = [this.aiHand, this.playerHand];
    },

    bloquearTurno() {
        this.skipTurn = true;
    },

    checkWin() {
        const playerSanos = this.playerBoard.filter(item => item.estado === 'sano').length;
        const aiSanos = this.aiBoard.filter(item => item.estado === 'sano').length;
        if (playerSanos >= 4) {
            this.messagesDiv.textContent = '¡Ganaste!';
            this.endTurnBtn.disabled = true;
        } else if (aiSanos >= 4) {
            this.messagesDiv.textContent = 'La IA ganó!';
            this.endTurnBtn.disabled = true;
        }
    },

    // Función para tirar dado
    tirarDado() {
        return Math.floor(Math.random() * 6) + 1;
    },

    // Función para expandir parásitos
    expandirParasitos(board) {
        board.forEach(item => {
            if (item.parasito && item.estado === 'enfermo') {
                // Infectar otro órgano sano si existe
                const sanoIndex = board.findIndex(i => i.estado === 'sano');
                if (sanoIndex !== -1) {
                    board[sanoIndex].estado = 'enfermo';
                    board[sanoIndex].parasito = true;
                    this.messagesDiv.textContent += ' El Parásito se expandió a otro órgano!';
                }
            }
        });
    },
};

// Inicializar el juego con el mazo
Juego.iniciar(Object.values(CARTAS));

// Event listener para el botón
Juego.endTurnBtn.addEventListener('click', () => {
    if (Juego.currentTurn === 'player') {
        Juego.cambiarTurno();
    }
});

Juego.modoBuffetBtn.addEventListener('click', () => {
    Juego.modoBuffetLibre = !Juego.modoBuffetLibre;
    Juego.modoBuffetBtn.textContent = Juego.modoBuffetLibre ? 'Desactivar Buffet Libre' : 'Activar Buffet Libre';
    Juego.messagesDiv.textContent = `Modo Buffet Libre ${Juego.modoBuffetLibre ? 'activado' : 'desactivado'}.`;
});


