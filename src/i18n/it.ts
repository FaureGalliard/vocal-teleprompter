import type { Messages } from './en'

export const it: Messages = {
    appName: 'Vocal Teleprompter',
    sampleScript:
        'Benvenuto in Vocal Teleprompter. Premi Avvia e leggi questo testo ad alta voce: il gobbo ti ascolta e segue la tua voce parola per parola. Fai una pausa quando vuoi, accelera o rallenta, e ti aspetterà. Fai clic su qualsiasi parola per riprendere da lì, oppure premi Modifica per scrivere il tuo copione. Quando condividi lo schermo su Zoom o Meet, questa finestra resta nascosta al tuo pubblico.',

    toolbar: {
        more: 'Copione e aiuto',
        editScript: 'Modifica copione',
        finishEditing: 'Termina modifica',
        pasteScript: 'Incolla dagli appunti',
        importScript: 'Importa un file .txt',
        clearScript: 'Cancella copione',
        newScript: 'Nuovo copione',
        myScripts: 'I miei copioni',
        allScripts: (n: number) => `Vedi tutti (${n})`,
        untitled: 'Copione senza titolo',
        deleteScript: 'Elimina questo copione',
        start: 'AVVIA',
        stop: 'FERMA',
        pause: 'PAUSA',
        resume: 'RIPRENDI',
        noMicrophones: 'Nessun microfono',
        speechLanguage: 'Lingua parlata',
        microphone: 'Microfono',
        size: 'Dimensione',
        background: 'Sfondo',
        text: 'Testo',
    },

    settings: {
        title: 'Impostazioni',
        interfaceLanguage: "Lingua dell'interfaccia",
        hideFromCapture: 'Nascondi durante la condivisione',
        hideFromCaptureHint: 'Zoom, Meet, OBS e gli screenshot non vedranno questa finestra',
        autoContrast: 'Contrasto automatico',
        autoContrastHint: 'Regola il colore del testo perché sia sempre leggibile',
        titleBar: 'Mostra barra del titolo',
        reset: 'Ripristina tutte le impostazioni',
        resetConfirm: 'Fai clic di nuovo per ripristinare',
        tutorial: 'Mostra il tutorial',
        targetDuration: 'Durata obiettivo',
        targetDurationHint: 'Ti dice se accelerare o rallentare. 0 = disattivato',
        readingLine: 'Linea di lettura',
        readingLineHint: 'Tiene la riga corrente in alto, vicino alla videocamera',
        clickThrough: 'Clic passanti',
        clickThroughHint: (keys: string) =>
            `I clic vanno all'app dietro. Disattiva con ${keys} o dall'icona nella barra`,
        countdown: 'Conto alla rovescia',
        countdownHint: "Secondi per prepararti prima che inizi l'ascolto",
        countdownOff: 'No',
        sectionReading: 'Lettura',
        sectionWindow: 'Finestra',
        sectionGeneral: 'Generale',
        sectionShortcuts: 'Scorciatoie',
        sectionAssistants: 'Assistenti IA',
        sectionUpdates: 'Aggiornamenti',
    },

    tour: {
        next: 'Avanti',
        prev: 'Indietro',
        done: 'Fatto',
        welcomeTitle: 'Benvenuto',
        welcome: 'Un giro veloce del gobbo. Ci vuole mezzo minuto.',
        scriptTitle: 'Il tuo copione',
        script: 'Da questo menu puoi modificare, incollare, importare o cancellare il tuo copione.',
        startTitle: 'Inizia ad ascoltare',
        start: 'Premi Avvia (o Spazio) e leggi ad alta voce. Il testo segue la tua voce.',
        languageTitle: 'Lingua parlata',
        language: 'Scegli la lingua in cui parlerai.',
        micTitle: 'Microfono',
        mic: 'Scegli quale microfono ascoltare e controllane il livello.',
        settingsTitle: 'Impostazioni',
        settings:
            'Dimensione del testo, colori e tipografia, come scorre il testo, tutti i tuoi copioni, scorciatoie e altro, in una finestra a parte.',
        canvasTitle: 'Modifica o salta',
        canvas: 'Fai clic su una parola per riprendere a leggere da lì. Fai di nuovo clic su di essa, o tra due parole, per modificare il copione proprio lì.',
        menuTitle: 'Barra degli strumenti',
        menu: 'Apri o chiudi la barra da qui. Tieni premuto il pulsante per spostare la finestra.',
        modeTitle: 'Voce o scorrimento costante',
        mode: 'Il testo segue la tua voce mentre leggi. Clicca qui per la modalità classica: scorre da solo, nel tempo scelto, senza microfono.',
    },

    cards: {
        position: (n: number, total: number) => `Slide ${n} / ${total}`,
        previous: 'Slide precedente',
        next: 'Slide successiva',
        hint: 'Suggerimento: una riga con --- inizia una nuova scheda slide',
    },

    pace: {
        wpm: (n: number) => `${n} parole/min`,
        left: (time: string) => `mancano ${time}`,
        estimate: (time: string) => `≈ ${time} di lettura`,
        target: (time: string) => `obiettivo ${time}`,
        'on-pace': 'Ritmo giusto',
        'speed-up': 'Accelera',
        'slow-down': 'Rallenta',
    },

    shortcuts: {
        title: 'Scorciatoie globali',
        toggleListening: 'Avvia / pausa',
        nextCard: 'Slide successiva',
        previousCard: 'Slide precedente',
        toggleWindow: 'Mostra / nascondi finestra',
        toggleClickThrough: 'Clic passanti sì / no',
        change: 'Fai clic, poi premi la nuova combinazione',
        pressKeys: 'Premi i tasti…',
        taken: (action: string) => `Già usata da “${action}”`,
        unavailable: "Un'altra app usa questa combinazione; scegline un'altra",
        resetDefaults: 'Ripristina le scorciatoie predefinite',
    },

    statusBar: {
        clickThroughOn: 'Clic passanti',
    },

    updates: {
        available: (v: string) => `È disponibile la versione ${v}`,
        install: 'Aggiorna ora',
        installVersion: (v: string) => `Installa ${v}`,
        later: 'Più tardi',
        downloading: (p: number) => `Download dell'aggiornamento… ${p}%`,
        check: 'Cerca aggiornamenti',
        checking: 'Ricerca…',
        upToDate: 'Sei aggiornato',
        failed: 'Impossibile cercare aggiornamenti',
        autoCheck: 'Cerca aggiornamenti automaticamente',
        version: (v: string) => `Versione ${v}`,
    },

    typography: {
        title: 'Tipografia',
        fonts: {
            sans: 'Sans',
            serif: 'Serif',
            mono: 'Mono',
            rounded: 'Arrotondato',
            legible: 'Leggibile',
        },
        weights: { 400: 'Normale', 600: 'Semigrassetto', 700: 'Grassetto' },
        lineHeight: 'Interlinea',
        width: 'Larghezza del testo',
        alignCenter: 'Centrato',
        alignLeft: 'Allineato a sinistra',
        reset: 'Ripristina valori',
    },

    ai: {
        title: 'Connettore IA (MCP)',
        hint: 'Lascia che Claude e altri assistenti IA scrivano il tuo copione e lo carichino qui',
        connect: 'Collega',
        connected: 'Collegato',
        copy: "Copia la configurazione per un'altra app",
        copied: 'Copiato',
        restart: (app: string) => `Fatto. Riavvia ${app} per usarlo`,
    },

    library: {
        search: 'Cerca nei tuoi copioni',
        noMatches: 'Nessun copione contiene queste parole',
        empty: 'Ancora nessun copione',
        open: 'Aprilo nel gobbo',
        onScreen: 'Sullo schermo',
        words: (n: number) => (n === 1 ? '1 parola' : `${n} parole`),
        confirmDelete: 'Eliminare?',
    },

    appearance: {
        title: 'Aspetto',
        opacity: 'Opacità dello sfondo',
        soften: 'Ammorbidisci lo sfondo',
        softenHint:
            'Sfoca ciò che si vede attraverso lo sfondo, come vetro smerigliato, perché il testo risalti',
    },

    mic: {
        title: 'Microfono in uso',
        level: 'Livello di ingresso: parla per provarlo',
        hint: 'Il riconoscimento vocale ascolta sempre il microfono predefinito di Windows. Per usarne un altro, cambialo in Windows.',
        change: 'Cambia in Windows',
        heard: 'Cosa sente il gobbo',
        systemDefault: 'Predefinito di sistema',
    },

    speechModel: {
        failed: 'Impossibile scaricare il modello vocale. Controlla la connessione e premi di nuovo Avvia',
        title: (language: string) => `Download del modello vocale: ${language}`,
        hint: 'Serve una sola volta per capire questa lingua. Il gobbo inizia ad ascoltare appena è pronto.',
        failedTitle: 'Il modello vocale non è stato scaricato',
        retry: 'Riprova',
        waiting: 'In attesa del modello vocale…',
    },

    classic: {
        title: 'Modalità di lettura',
        voice: 'Segui la mia voce',
        classic: 'Scorrimento costante',
        voiceHint: 'Il testo avanza mentre lo leggi ad alta voce',
        classicHint: 'Il testo scorre da solo nel tempo scelto, senza microfono',
        speed: 'Durata',
        speedHint: 'Quanto dura tutto il testo, che fissa la velocità (↑ ↓ nella finestra)',
        faster: 'Più breve (più veloce)',
        slower: 'Più lungo (più lento)',
        modeVoice: 'Segue la tua voce · clic per lo scorrimento costante',
        modeClassic: 'Scorrimento costante · clic per seguire la tua voce',
        auto: 'auto',
        minutesHint: 'Vuoto: quanto dura il testo a un ritmo normale',
    },

    scrolling: {
        title: 'Scorrimento',
        ahead: 'Righe sotto',
        fixed: 'Riga fissa',
        aheadHint: 'Il testo resta fermo e scorre solo per tenere visibili alcune righe sotto',
        fixedHint: 'La riga che leggi resta alla stessa altezza',
        linesBelow: 'Righe tenute sotto',
        position: 'Posizione della riga',
    },

    titleBar: {
        moveDown: 'Sposta in basso',
        moveUp: 'Sposta in alto',
        minimize: 'Riduci a icona',
        maximize: 'Ingrandisci',
        close: 'Chiudi',
    },

    tray: {
        show: 'Mostra',
        hide: 'Nascondi',
        quit: 'Esci',
        clickThrough: 'Attiva/disattiva clic passanti',
    },

    canvas: {
        placeholder: 'Il tuo testo apparirà qui',
        editPlaceholder: 'Scrivi o incolla qui il tuo copione…',
    },

    textFiles: 'Testo',
    microphone: (id: string) => `Microfono ${id}`,

    errorNotice: {
        title: "Impossibile iniziare l'ascolto",
        general:
            "Controlla che il microfono sia collegato e che nessun'altra app lo stia usando, poi premi di nuovo Avvia. Puoi sceglierne un altro nel menu del microfono.",
        details: 'Dettagli',
        close: 'Chiudi',
    },

    errors: {
        unsupported: 'Riconoscimento vocale non disponibile',
        microphone: 'Impossibile accedere al microfono',
        'not-allowed': 'Accesso al microfono negato',
        'service-not-allowed': 'Servizio vocale non consentito',
        'audio-capture': 'Nessun microfono trovato',
        'language-not-supported': 'Lingua non supportata',
        network: 'Errore di rete, nuovo tentativo…',
        'model-missing': 'Il modello vocale di questa lingua non è ancora installato',
        'model-unreadable':
            'Impossibile caricare il modello vocale; eliminalo e scaricalo di nuovo',
        'microphone-unavailable': 'Quel microfono non è disponibile; scegline un altro',
    },
}
