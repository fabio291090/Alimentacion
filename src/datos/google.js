// Entrar con el selector de cuentas de Google dentro de la página (Google
// Identity Services), como Contabilidapp: es más rápido que la ventana de
// Firebase. Google da un token y con él se entra en Firebase.
// Sin GOOGLE_CLIENT_ID se usa la ventana de siempre.

// «Web client ID» de Firebase (Authentication > Google > Web SDK). Es público.
export const GOOGLE_CLIENT_ID = '248839226135-vk9t8lnh5apt7ftjo2tejqjcjgprl5bu.apps.googleusercontent.com'

let listo = null

// Carga el script de Google y lo prepara. `alToken(idToken)` recibe cada
// inicio de sesión. Si no carga en 8 s, la promesa falla.
export function prepararGoogle(alToken) {
  if (!listo) {
    listo = new Promise((resolver, rechazar) => {
      const script = document.createElement('script')
      script.src = 'https://accounts.google.com/gsi/client'
      script.async = true
      script.onerror = () => rechazar(new Error('No cargó el script de Google'))
      document.head.append(script)
      const inicio = Date.now()
      const intentar = () => {
        if (window.google?.accounts?.id) {
          window.google.accounts.id.initialize({
            client_id: GOOGLE_CLIENT_ID,
            callback: (r) => alToken(r.credential),
            auto_select: true,
            cancel_on_tap_outside: false,
            use_fedcm_for_prompt: true,
          })
          resolver()
        } else if (Date.now() - inicio > 8000) {
          rechazar(new Error('El script de Google tarda demasiado'))
        } else {
          setTimeout(intentar, 100)
        }
      }
      intentar()
    })
    listo.catch(() => {
      listo = null // se puede volver a intentar
    })
  }
  return listo
}

// Pinta el botón de Google en `elemento` y ofrece la cuenta del móvil.
export function pintarBotonGoogle(elemento) {
  window.google.accounts.id.renderButton(elemento, {
    theme: 'outline',
    size: 'large',
    shape: 'pill',
    text: 'signin_with',
    locale: 'es',
    width: 260,
  })
  window.google.accounts.id.prompt()
}

// Al salir, que no vuelva a entrar solo con la misma cuenta.
export function olvidarCuentaGoogle() {
  window.google?.accounts?.id?.disableAutoSelect()
}
