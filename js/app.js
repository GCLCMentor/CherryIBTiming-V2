/*
 * @proyecto        Cherry Ib Timing V2
 * Una herramienta web para la gestión del tiempo durante las examinaciones del Programa del Diploma del Bachillerato Internacional (IB).
 * @archivo         js/app.js
 * @creación        18-Oct-2025 · Última actualización: 18-Oct-2025.
 * @licencias       FileSaver.js (MIT License) — https://github.com/eligrey/FileSaver.js/blob/master/LICENSE.md
 * @version         2.0
 * @tecnologías     JavaScript, FileSaver.js.
 * @descripción     Este archivo contiene toda la lógica y funcionalidad del lado del cliente.
 * Maneja la creación dinámica de los formularios, el control de los temporizadores,
 * la gestión de estados de la interfaz, la recolección de datos, la generación
 * del archivo de texto para descarga local y la comunicación asíncrona (Fetch API)
 * con el script de PHP para el guardado en el servidor.
 */

document.addEventListener('DOMContentLoaded', () => {
    // --- ELEMENT SELECTORS ---
    const params = new URLSearchParams(window.location.search);
    const examCount = parseInt(params.get('exams')) || 1;
    const timerContainer = document.getElementById('timer-container');
    const currentTimeEl = document.getElementById('current-time');
    const activateBtn = document.getElementById('activate-btn');
    const readingTimeBtn = document.getElementById('reading-time-btn');
    const startExam1Btn = document.getElementById('start-exam-1-btn');
    // Se comprueba si el botón del examen 2 existe antes de asignarlo
    const startExam2Btn = document.getElementById('start-exam-2-btn');
    const finishBtn = document.getElementById('finish-btn');
    const backBtn = document.getElementById('back-btn');
    const modal = document.getElementById('reading-time-modal');
    const modalCountdownEl = document.getElementById('reading-time-countdown');
    const pauseResumeReadingBtn = document.getElementById('pause-resume-reading-btn');
    const stopReadingBtn = document.getElementById('stop-reading-btn');
    // Selector para el contenedor de los botones de la ventana modal Reading Time
    const readingModalControls = document.querySelector('.modal-controls');

    // --- STATE VARIABLES ---
    let clockInterval;
    let readingInterval;
    let examData = [];
    let isExamActivated = false;
    let isReadingTimeActive = false;
    let isExamRunning = false;
    let audioCtx;
    let isReadingTimePaused = false;

    // --- INITIALIZATION ---
    function init() {
        startClock();
        createExamForms();
        setupEventListeners();
        // Ocultar el botón del examen 2 si solo hay un examen
        if (examCount < 2 && startExam2Btn) {
            startExam2Btn.style.display = 'none';
        }
    }

    // --- UI & FORM CREATION ---
    function createExamForms() {
        for (let i = 1; i <= examCount; i++) {
            timerContainer.innerHTML += `
                <div class="exam-timer" id="exam-timer-${i}">
                    <div class="exam-header">
                        <h2>Exam ${i}</h2>
                        <button class="info-btn" id="info-btn-${i}" style="display: none;" title="View Exam Details" aria-label="View Exam Details">ℹ️</button>
                    </div>
                    <div class="countdown">
                        <h3>Time Remaining</h3>
                        <p id="countdown-${i}" class="timer-blue">00:00:00</p>
                    </div>
                    <div class="exam-info" id="exam-info-${i}"></div>
                    <div class="status-message" id="status-message-${i}"></div>
                    <div id="form-${i}">
                        <div class="form-group">
                            <label for="subject-${i}">Subject:</label>
                            <input type="text" id="subject-${i}" name="subject-${i}">
                        </div>
                        <div class="form-row">
                            <div class="form-group">
                                <label for="level-${i}">Level:</label>
                                <select id="level-${i}" name="level-${i}">
                                    <option value="Standard Level">Standard Level</option>
                                    <option value="High Level">High Level</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label for="paper-${i}">Paper:</label>
                                <select id="paper-${i}" name="paper-${i}">
                                    <option value="Paper 1">Paper 1</option>
                                    <option value="Paper 2">Paper 2</option>
                                    <option value="Paper 3">Paper 3</option>
                                </select>
                            </div>
                        </div>
                        <div class="form-row">
                            <div class="form-group">
                                <label for="duration-hours-${i}">Duration (Hours):</label>
                                <input type="number" id="duration-hours-${i}" min="0" max="10" value="1">
                            </div>
                            <div class="form-group">
                                <label for="duration-minutes-${i}">Duration (Minutes):</label>
                                <input type="number" id="duration-minutes-${i}" min="0" max="59" value="30">
                            </div>
                        </div>
                        <div class="form-group">
                            <label for="invigilator-${i}">Invigilator's Name:</label>
                            <input type="text" id="invigilator-${i}" maxlength="50">
                        </div>
                    </div>
                    <div class="info-modal" id="info-modal-${i}">
                        <button class="info-modal-close" id="close-modal-btn-${i}">&times;</button>
                        <h4>Exam ${i} - Timing Details</h4>
                        <p><strong>Start Time:</strong> <span id="start-time-${i}">--:--:--</span></p>
                        <p><strong>End Time:</strong> <span id="end-time-${i}">--:--:--</span></p>
                        <hr>
                        <p><strong>30-Minute Reminder:</strong> <span id="thirty-min-time-${i}">--:--:--</span></p>
                        <p><strong>5-Minute Reminder:</strong> <span id="five-min-time-${i}">--:--:--</span></p>
                    </div>
                </div>
            `;
        }
    }

    // --- EVENT LISTENERS ---
    function setupEventListeners() {
        if(activateBtn) activateBtn.addEventListener('click', activateExams);
        if(readingTimeBtn) readingTimeBtn.addEventListener('click', startReadingTime);
        if(startExam1Btn) startExam1Btn.addEventListener('click', () => startExam(1));
        // Se comprueba si el botón existe antes de añadir el listener
        if (examCount > 1 && startExam2Btn) {
            startExam2Btn.addEventListener('click', () => startExam(2));
        }
        if(finishBtn) finishBtn.addEventListener('click', finishAndSave);

        // <<< LÓGICA REVISADA Y CON DEPURACIÓN ---
        if (backBtn) {
            backBtn.addEventListener('click', (event) => {
                event.preventDefault();

                // Imprimimos el estado actual en la consola para depurar
                console.log(`Back button clicked. State: isExamRunning=${isExamRunning}, isReadingTimeActive=${isReadingTimeActive}, isExamActivated=${isExamActivated}`);

                if (isExamRunning) {
                    // CASO 4: Examen en curso
                    console.log("Action: Confirming to go back during exam.");
                    const confirmation = confirm('Are you sure you want to go back?\nThe current exam session will be lost.');
                    if (confirmation) {
                        window.location.href = 'index.php';
                    }
                } else if (isExamActivated || isReadingTimeActive) {
                    // CASO 2 y 3: Examen activado o en tiempo de lectura
                    console.log("Action: Deactivating to return to form.");
                    deactivateToForm();
                } else {
                    // CASO 1: En el formulario inicial, sin activar
                    console.log("Action: Navigating to index.php.");
                    window.location.href = 'index.php';
                }
            });
        }
        // Event listeners para ambos botones del modal
        if (pauseResumeReadingBtn) {
            pauseResumeReadingBtn.addEventListener('click', toggleReadingTimePause);
        }
        if (stopReadingBtn) {
            stopReadingBtn.addEventListener('click', stopReadingTime);
        }
    }

    // --- CORE FUNCTIONS ---
    // Función de sonido de dos tonos con desvanecimiento lento
    function playSound(reps = 1) {
        try {
            if (!audioCtx) {
                // Comprueba explícitamente qué API de Audio está disponible
                const AudioContext = window.AudioContext || (window.webkitAudioContext || null);
                if (AudioContext) {
                    audioCtx = new AudioContext();
                } else {
                    // Si ninguna API de audio es compatible, no hace nada y evita errores.
                    console.error("Web Audio API is not supported in this browser.");
                    return;
                }
            }

            const playChime = () => {
                const now = audioCtx.currentTime;
                const duration = 1.5;
                const highNote = 1046.50; // Nota C6 (Do)
                const lowNote = 783.99;  // Nota G5 (Sol)
                const initialVolume = 0.5; // Volumen inicial, ajustado para ser tenue

                // Oscilador para la nota ALTA (empieza primero)
                const oscHigh = audioCtx.createOscillator();
                const gainHigh = audioCtx.createGain();
                oscHigh.connect(gainHigh);
                gainHigh.connect(audioCtx.destination);
                oscHigh.type = 'sine';
                oscHigh.frequency.setValueAtTime(highNote, now);
                gainHigh.gain.setValueAtTime(initialVolume, now);
                gainHigh.gain.exponentialRampToValueAtTime(0.0001, now + duration);
                oscHigh.start(now);
                oscHigh.stop(now + duration);

                // Oscilador para la nota BAJA (empieza un poco después)
                const oscLow = audioCtx.createOscillator();
                const gainLow = audioCtx.createGain();
                oscLow.connect(gainLow);
                gainLow.connect(audioCtx.destination);
                oscLow.type = 'sine';
                oscLow.frequency.setValueAtTime(lowNote, now + 0.1);
                gainLow.gain.setValueAtTime(initialVolume, now + 0.1);
                gainLow.gain.exponentialRampToValueAtTime(0.0001, now + duration);
                oscLow.start(now + 0.25);
                oscLow.stop(now + duration);
            };

            for (let i = 0; i < reps; i++) {
                setTimeout(playChime, i * 1800);
            }
        } catch (e) {
            console.error("Could not play sound:", e);
        }
    }

    // Función para pausar/reanudar
    function toggleReadingTimePause() {
        isReadingTimePaused = !isReadingTimePaused; // Invierte el estado de pausa

        if (pauseResumeReadingBtn) {
            if (isReadingTimePaused) {
                pauseResumeReadingBtn.textContent = 'Resume';
                pauseResumeReadingBtn.classList.add('btn-resume');
            } else {
                pauseResumeReadingBtn.textContent = 'Pause';
                pauseResumeReadingBtn.classList.remove('btn-resume');
            }
        }
    }

    // Función para detener
    function stopReadingTime() {
        if (!isReadingTimeActive) return;
        clearInterval(readingInterval);
        isReadingTimeActive = false;
        if (modal) {
            modal.style.display = 'none';
        }
    }

    function startClock() {
        // Esta función no se ha modificado.
        clockInterval = setInterval(() => {
            currentTimeEl.textContent = new Date().toLocaleTimeString('en-US');
        }, 1000);
    }

    // Revierte al formulario conservando los datos. Se comprueban los elementos antes de usarlos
    function deactivateToForm() {
        if (isReadingTimeActive) {
            clearInterval(readingInterval);
            if(modal) modal.style.display = 'none';
        }

        for (let i = 1; i <= examCount; i++) {
            const form = document.getElementById(`form-${i}`);
            const info = document.getElementById(`exam-info-${i}`);
            const infoBtn = document.getElementById(`info-btn-${i}`);
            if(form) form.style.display = 'block';
            if(info) info.style.display = 'none';
            if(infoBtn) infoBtn.style.display = 'none';
        }

        if(activateBtn) activateBtn.style.display = 'inline-block';
        if(readingTimeBtn) readingTimeBtn.style.display = 'none';
        if(startExam1Btn) startExam1Btn.style.display = 'none';
        if (examCount > 1) startExam2Btn.style.display = 'none';
        if (startExam2Btn) startExam2Btn.style.display = 'none'; // Oculta el botón 2 al volver al formulario
        //document.getElementById('color-legend').style.display = 'none';

        // Repoblamos los campos del formulario desde el array 'examData'
        examData.forEach((data, index) => {
            const i = index + 1;
            const subject = document.getElementById(`subject-${i}`);
            const level = document.getElementById(`level-${i}`);
            const paper = document.getElementById(`paper-${i}`);
            const hours = document.getElementById(`duration-hours-${i}`);
            const minutes = document.getElementById(`duration-minutes-${i}`);
            const invigilator = document.getElementById(`invigilator-${i}`);
            if(subject) subject.value = data.subject;
            if(level) level.value = data.level;
            if(paper) paper.value = data.paper;
            if(hours) hours.value = data.hours;
            if(minutes) minutes.value = data.minutes;
            if(invigilator) invigilator.value = data.invigilator;
        });

        // Reseteamos los estados para volver al estado de "formulario"
        isExamActivated = false;
        isReadingTimeActive = false;
        console.log("System reverted to form state.");
    }

    function activateExams() {
        examData = []; // Limpiamos datos antiguos para guardar los nuevos (o corregidos)
        for (let i = 1; i <= examCount; i++) {
            const subject = document.getElementById(`subject-${i}`).value;
            const level = document.getElementById(`level-${i}`).value;
            const paper = document.getElementById(`paper-${i}`).value;
            const hours = document.getElementById(`duration-hours-${i}`).value;
            const minutes = document.getElementById(`duration-minutes-${i}`).value;
            const invigilator = document.getElementById(`invigilator-${i}`).value.toUpperCase();

            if (!subject || !invigilator) {
                alert(`Please complete all fields for Exam ${i}.`);
                return; // Detenemos si la validación falla
            }

            examData[i - 1] = { subject, level, paper, hours, minutes, invigilator };

            document.getElementById(`form-${i}`).style.display = 'none';
            document.getElementById(`info-btn-${i}`).style.display = 'inline-block';

            const infoDiv = document.getElementById(`exam-info-${i}`);
            infoDiv.innerHTML = `
                <p><strong>Subject:</strong> ${subject}</p>
                <p><strong>Level:</strong> ${level} &nbsp;&nbsp; <strong>Test:</strong> ${paper}</p>
                <p><strong>Examination Time:</strong> ${hours} hours ${minutes} minutes</p>
            `;
            infoDiv.style.display = 'block';
        }

        activateBtn.style.display = 'none';
        readingTimeBtn.style.display = 'inline-block';
        isExamActivated = true; // Actualizamos el estado
    }

    function startReadingTime() {
        isReadingTimePaused = false;
        if (pauseResumeReadingBtn) {
            pauseResumeReadingBtn.textContent = 'Pause';
            pauseResumeReadingBtn.classList.remove('btn-resume');
        }
        // Asegura que los botones sean visibles al iniciar
        if (readingModalControls) {
            readingModalControls.style.display = 'flex';
        }
        // Restablece el contador a 5:00 cada vez que se inicia
        if(modalCountdownEl) modalCountdownEl.textContent = '5:00';
        if (readingTimeBtn) readingTimeBtn.style.display = 'none';
        if (startExam1Btn) startExam1Btn.style.display = 'inline-block';
        if (examCount > 1 && startExam2Btn) {
            startExam2Btn.style.display = 'inline-block';
        }
        if (modal) modal.style.display = 'flex';
        isReadingTimeActive = true; // Actualizamos el estado
        let readingSeconds = 300; // 5 minutos

        readingInterval = setInterval(() => {
            if (!isReadingTimePaused) {
                readingSeconds--;
                const min = Math.floor(readingSeconds / 60);
                const sec = readingSeconds % 60;
                if (modalCountdownEl) modalCountdownEl.textContent = `${min}:${sec < 10 ? '0' : ''}${sec}`;

                if (readingSeconds <= 0) {
                    clearInterval(readingInterval);
                    if (modalCountdownEl) modalCountdownEl.textContent = 'EXPIRED';
                    isReadingTimeActive = false;
                    playSound(1);
                    // Oculta los botones cuando el tiempo expira
                    if (readingModalControls) {
                        readingModalControls.style.display = 'none';
                    }
                    setTimeout(() => {
                        if (modal) modal.style.display = 'none';
                    }, 5000);
                }
            }
        }, 1000);
    }

    function startExam(examNumber) {
        if (isExamRunning && examData[examNumber - 1].startTime) return; // Previene reiniciar un examen ya iniciado

        isExamRunning = true;
        isReadingTimeActive = false;

        if (modal.style.display !== 'none') {
            clearInterval(readingInterval);
            modal.style.display = 'none';
        }

        const data = examData[examNumber - 1];
        const durationInSeconds = (parseInt(data.hours) * 3600) + (parseInt(data.minutes) * 60);
        const endTime = new Date(new Date().getTime() + durationInSeconds * 1000);

        data.startTime = new Date();
        data.endTime = endTime;

        // El resto de la función 'startExam' no ha sido modificada...
        const thirtyMinReminder = new Date(endTime.getTime() - 30 * 60000);
        const fiveMinReminder = new Date(endTime.getTime() - 5 * 60000);

        document.getElementById(`start-time-${examNumber}`).textContent = data.startTime.toLocaleTimeString('en-US');
        document.getElementById(`end-time-${examNumber}`).textContent = data.endTime.toLocaleTimeString('en-US');
        document.getElementById(`thirty-min-time-${examNumber}`).textContent = thirtyMinReminder.toLocaleTimeString('en-US');
        document.getElementById(`five-min-time-${examNumber}`).textContent = fiveMinReminder.toLocaleTimeString('en-US');

        const infoBtn = document.getElementById(`info-btn-${examNumber}`);
        const infoModal = document.getElementById(`info-modal-${examNumber}`);
        const closeModalBtn = document.getElementById(`close-modal-btn-${examNumber}`);

        infoBtn.addEventListener('click', () => { infoModal.classList.add('is-visible'); });
        closeModalBtn.addEventListener('click', () => { infoModal.classList.remove('is-visible'); });

        const countdownEl = document.getElementById(`countdown-${examNumber}`);
        const statusMessageEl = document.getElementById(`status-message-${examNumber}`);
        statusMessageEl.style.display = 'block';

        const timerInterval = setInterval(() => {
            const now = new Date();
            const remaining = Math.max(0, Math.floor((endTime - now) / 1000));
            const hours = Math.floor(remaining / 3600);
            const minutes = Math.floor((remaining % 3600) / 60);
            const seconds = remaining % 60;

            countdownEl.textContent = `${hours < 10 ? '0' : ''}${hours}:${minutes < 10 ? '0' : ''}${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;

            // Lógica para los sonidos de recordatorio
            if (remaining === 1800) { // Exactamente 30 minutos
                playSound(1);
            }
            if (remaining === 300) { // Exactamente 5 minutos
                playSound(1);
            }

            countdownEl.classList.remove('timer-green', 'timer-orange', 'timer-red', 'timer-blue');
            statusMessageEl.className = 'status-message';

            if (remaining <= 0) {
                countdownEl.classList.add('timer-red');
                statusMessageEl.textContent = 'EXAM FINISHED';
                statusMessageEl.classList.add('timer-red');
                clearInterval(timerInterval);
                countdownEl.classList.add('timer-blink-effect');
                let blinkCount = 0;
                const soundInterval = setInterval(() => {
                    playSound(1);
                    blinkCount++;
                    if (blinkCount >= 5) clearInterval(soundInterval);
                }, 1000);
            } else if (remaining <= 300) {
                countdownEl.classList.add('timer-orange');
                statusMessageEl.textContent = 'LESS THAN 5 MINUTES REMAINING';
                statusMessageEl.classList.add('timer-orange');
            } else if (remaining <= 1800) {
                countdownEl.classList.add('timer-green');
                statusMessageEl.textContent = 'LESS THAN 30 MINUTES REMAINING';
                statusMessageEl.classList.add('timer-green');
            } else {
                countdownEl.classList.add('timer-blue');
                statusMessageEl.textContent = 'EXAM IN PROGRESS';
                statusMessageEl.classList.add('timer-blue');
            }
        }, 1000);

        document.getElementById(`start-exam-${examNumber}-btn`).style.display = 'none';
        if (examData.every(exam => exam.startTime)) {
            finishBtn.style.display = 'inline-block';
        }
    }

    function finishAndSave() {
        // Esta función no se ha modificado.
        const confirmation = confirm('Are you sure you want to finish and save the session?');
        if (confirmation) {
            const now = new Date();
            const pad = (num) => String(num).padStart(2, '0');
            const year = now.getFullYear();
            const month = pad(now.getMonth() + 1);
            const day = pad(now.getDate());
            const hours = pad(now.getHours());
            const minutes = pad(now.getMinutes());
            const seconds = pad(now.getSeconds());
            const date = `${year}-${month}-${day}`;
            const time = `${hours}_${minutes}_${seconds}`;
            const fileName = `Examination Session IBDP - GCLC - ${date} at ${time}.txt`;
            let fileContent = `IB Diploma Programme - Examination Session Log\nDate: ${now.toDateString()}\n\n`;

            examData.forEach((data, index) => {
                fileContent += `--- Exam ${index + 1} ---\n`;
                fileContent += `Subject: ${data.subject}\n`;
                fileContent += `Level: ${data.level}\n`;
                fileContent += `Paper: ${data.paper}\n`;
                fileContent += `Invigilator: ${data.invigilator}\n`;
                fileContent += `Scheduled Duration: ${data.hours}h ${data.minutes}m\n`;
                fileContent += `Start Time: ${data.startTime.toLocaleTimeString('en-US')}\n`;
                fileContent += `End Time: ${data.endTime.toLocaleTimeString('en-US')}\n\n`;
            });

            const blob = new Blob([fileContent], { type: 'text/plain;charset=utf-8' });
            saveAs(blob, fileName);

            fetch('php/save_data.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ fileName, content: fileContent })
            })
                .then(response => response.json())
                .then(data => {
                    console.log('Server response:', data);
                    alert('EXAM SESSION FINISHED.\nData saved locally and to the server.');
                    window.location.href = 'index.php';
                })
                .catch(error => {
                    console.error('Error saving to server:', error);
                    alert('EXAM SESSION FINISHED.\nData saved locally. An error occurred while saving to the server.');
                    window.location.href = 'index.php';
                });
        }
    }

    // --- RUN APP ---
    init();
});