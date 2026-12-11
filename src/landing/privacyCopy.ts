type Section = { title: string; body: string[] }

export const privacyCopy: Record<'es' | 'en', { title: string; updated: string; back: string; intro: string; sections: Section[] }> = {
  es: {
    title: 'Política de privacidad',
    updated: 'Última actualización: 11 de diciembre de 2026',
    back: 'Volver al inicio',
    intro:
      'Wishboard es un proyecto personal y gratuito para anotar deseos, lo que ya tienes y tus metas. Esta página explica qué datos guarda, para qué y cómo puedes borrarlos.',
    sections: [
      {
        title: 'Quién es responsable',
        body: [
          'Wishboard lo desarrolla y mantiene Racso24k, desde Lima, Perú. Para cualquier consulta sobre tus datos puedes escribir en github.com/Racso24k/wishboard/issues.',
        ],
      },
      {
        title: 'Si usas Wishboard sin cuenta',
        body: [
          'Todo lo que anotas se guarda solo en tu navegador (almacenamiento local). No se envía a nuestros servidores. Si borras los datos del navegador, se pierden, salvo que hayas exportado un respaldo.',
        ],
      },
      {
        title: 'Qué datos guardamos si creas una cuenta',
        body: [
          'Cuenta: tu correo. Si entras con Google o GitHub, también el nombre y la foto que ese proveedor comparte.',
          'Perfil: tu apodo, foto, descripción corta y qué secciones compartes. Tu nombre real se guarda aparte y nunca se muestra a otras personas.',
          'Tablero: tus deseos, cosas, metas, ahorros, notas, categorías, setup y lo que le pides recordar a Michi.',
          'Comunidad: tus solicitudes de amistad, amistades, publicaciones y las fotos que subes.',
        ],
      },
      {
        title: 'Para qué los usamos',
        body: [
          'Solo para darte el servicio: iniciar sesión, guardar y sincronizar tu tablero entre dispositivos y mostrar a tus amigos lo que tú decides compartir.',
          'No mostramos publicidad, no vendemos datos y no los usamos para crear perfiles comerciales.',
        ],
      },
      {
        title: 'Datos de tu cuenta de Google',
        body: [
          'Si entras con Google solo pedimos los permisos básicos (correo, nombre y foto) para crear tu cuenta e identificarte. No accedemos a tu Gmail, Drive, contactos ni a ningún otro servicio de Google.',
          "Wishboard's use and transfer of information received from Google APIs adheres to the Google API Services User Data Policy, including the Limited Use requirements.",
        ],
      },
      {
        title: 'Con quién se comparten',
        body: [
          'Con tus amigos aceptados, solo las secciones que actives en "Qué ven tus amigos". Tus notas y tu nombre real nunca se comparten.',
          'Con los servicios que hacen funcionar la web: Supabase (base de datos, inicio de sesión y fotos; servidores en São Paulo, Brasil) y GitHub Pages (aloja la página).',
          'Michi usa Google Gemini solo si tú agregas tu propia API key. En ese caso tus mensajes, los datos de tu tablero que Michi necesita para responder y, si le hablas, tu audio, van directo desde tu navegador a Google con tu key. La key se guarda solo en tu navegador.',
          'Para sugerir imágenes, el nombre del elemento que escribes se envía a Wikimedia Commons y Openverse. El dictado por voz puede usar el servicio de reconocimiento de tu navegador.',
        ],
      },
      {
        title: 'Seguridad',
        body: [
          'Las conexiones van cifradas (HTTPS). Cada dato tiene dueño y las reglas de acceso viven en la base de datos: nadie puede leer tu tablero salvo tú, y tus amigos solo ven lo que compartes.',
        ],
      },
      {
        title: 'Tus derechos y cómo borrar tus datos',
        body: [
          'Puedes ver y editar tus datos en la app en cualquier momento, y exportarlos como respaldo desde Ajustes.',
          'Puedes eliminar tu cuenta desde Cuenta > Eliminar cuenta. Se borran de inmediato tu cuenta, perfil, tablero, amistades, publicaciones y fotos.',
          'Conforme a la Ley N.° 29733 de Protección de Datos Personales del Perú, puedes ejercer tus derechos de acceso, rectificación, cancelación y oposición escribiendo al contacto de arriba.',
        ],
      },
      {
        title: 'Menores de edad',
        body: ['Wishboard no está dirigido a menores de 14 años.'],
      },
      {
        title: 'Cambios',
        body: ['Si esta política cambia, se actualizará la fecha de arriba y los cambios importantes se avisarán en la app.'],
      },
    ],
  },
  en: {
    title: 'Privacy policy',
    updated: 'Last updated: December 11, 2026',
    back: 'Back to home',
    intro:
      'Wishboard is a free personal project to keep track of your wishes, the things you already own and your goals. This page explains what data it stores, why, and how you can delete it.',
    sections: [
      {
        title: 'Who is responsible',
        body: [
          'Wishboard is built and maintained by Racso24k, from Lima, Peru. For any question about your data, write at github.com/Racso24k/wishboard/issues.',
        ],
      },
      {
        title: 'If you use Wishboard without an account',
        body: [
          'Everything you add is stored only in your browser (local storage). It is not sent to our servers. If you clear your browser data it is lost, unless you exported a backup.',
        ],
      },
      {
        title: 'What we store if you create an account',
        body: [
          'Account: your email. If you sign in with Google or GitHub, also the name and photo that provider shares.',
          'Profile: your nickname, photo, short bio and which sections you share. Your real name is stored separately and is never shown to other people.',
          'Board: your wishes, things, goals, savings, notes, categories, setup and what you ask Michi to remember.',
          'Community: your friend requests, friendships, posts and the photos you upload.',
        ],
      },
      {
        title: 'What we use it for',
        body: [
          'Only to provide the service: signing you in, saving and syncing your board across devices, and showing your friends what you choose to share.',
          'We show no ads, never sell data and do not use it to build commercial profiles.',
        ],
      },
      {
        title: 'Google account data',
        body: [
          'If you sign in with Google we only request the basic scopes (email, name and photo) to create your account and identify you. We do not access your Gmail, Drive, contacts or any other Google service.',
          "Wishboard's use and transfer of information received from Google APIs adheres to the Google API Services User Data Policy, including the Limited Use requirements.",
        ],
      },
      {
        title: 'Who it is shared with',
        body: [
          'Your accepted friends, only the sections you turn on in "What your friends see". Your notes and real name are never shared.',
          'The services that run the site: Supabase (database, sign-in and photos; servers in São Paulo, Brazil) and GitHub Pages (hosts the page).',
          'Michi uses Google Gemini only if you add your own API key. In that case your messages, the board data Michi needs to answer and, if you talk to it, your audio, go straight from your browser to Google with your key. The key is stored only in your browser.',
          'To suggest images, the item name you type is sent to Wikimedia Commons and Openverse. Voice dictation may use your browser speech recognition service.',
        ],
      },
      {
        title: 'Security',
        body: [
          'Connections are encrypted (HTTPS). Every record has an owner and access rules live in the database: nobody can read your board but you, and friends only see what you share.',
        ],
      },
      {
        title: 'Your rights and deleting your data',
        body: [
          'You can view and edit your data in the app at any time, and export it as a backup from Settings.',
          'You can delete your account from Account > Delete account. Your account, profile, board, friendships, posts and photos are deleted immediately.',
          "Under Peru's Personal Data Protection Law (Ley N.° 29733) you can exercise your rights of access, rectification, cancellation and objection by writing to the contact above.",
        ],
      },
      {
        title: 'Children',
        body: ['Wishboard is not directed to children under 14.'],
      },
      {
        title: 'Changes',
        body: ['If this policy changes, the date above will be updated and important changes will be announced in the app.'],
      },
    ],
  },
}
