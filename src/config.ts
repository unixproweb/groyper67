// ===== CONTENIDO EDITABLE =====
export const NAV: [string, string][] = [['identity','Identity'],['work','Work'],['lab','Lab'],['contact','Contact']]
export type Project = { title: string; description: string; tech: string[]; url?: string }
export const CONFIG = {
  email: 'groypercozy@gmail.com',
  socials: [{ name: 'Instagram @merbiam', url: 'https://instagram.com/merbiam' }] as { name: string; url?: string }[],
  projects: [
    { title: 'Tarjetas NFC', description: 'Tarjetas NFC con Google.', tech: [], url: 'https://nfc.groyper67.com' },
    { title: 'Menú digital', description: 'Menú digital para negocios.', tech: [], url: 'https://menu.groyper67.com' },
    { title: 'Sitios web y CRM', description: 'Creación de sitios web y CRM.', tech: [], url: 'https://crm.groyper67.com' },
  ] as Project[],
  lab: [['Experimentos WebGL','Shaders, escenas y materiales.'],['Generative art','Sistemas que dibujan solos.'],['Inteligencia artificial','Prototipos con modelos y datos.'],['Interfaces experimentales','Componentes y microinteracciones.'],['Desarrollo creativo','Código como material de diseño.']] as [string, string][],
}
