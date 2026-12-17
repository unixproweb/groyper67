// ===== CONTENIDO EDITABLE =====
export const NAV: [string, string][] = [['identity','Identity'],['work','Work'],['lab','Lab'],['contact','Contact']]
export type Project = { title: string; note: string; tag: string; url?: string }
export const CONFIG = {
  email: 'groypercozy@gmail.com',
  socials: [{ name: 'Instagram @merbiam', url: 'https://instagram.com/merbiam' }] as { name: string; url?: string }[],
  projects: [
    { title: 'Café 9', tag: 'Negocio · Sitio web', note: 'Descripción pendiente' },
    { title: 'Tortas Tec', tag: 'Negocio · Sitio web', note: 'Descripción pendiente' },
    { title: 'Menús digitales', tag: 'Menú digital', note: 'menu.groyper67.com', url: 'https://menu.groyper67.com' },
    { title: 'Tarjetas NFC', tag: 'NFC', note: 'nfc.groyper67.com', url: 'https://nfc.groyper67.com' },
    { title: 'Sistemas de gestión', tag: 'Sistema', note: 'Descripción pendiente' },
    { title: 'Desarrollo de CRM', tag: 'CRM', note: 'crm.groyper67.com', url: 'https://crm.groyper67.com' },
    { title: 'Experiencias digitales experimentales', tag: 'Experimental · WebGL', note: 'Este sitio' },
  ] as Project[],
  build: [['Sitios web','Diseño y desarrollo de sitios web.','Web'],['Menús digitales','Menús digitales para negocios.','Menú'],['Tarjetas NFC','Tarjetas con tecnología NFC.','NFC'],['Sistemas de gestión','Software para operar y medir un negocio.','Sistema'],['CRM','Gestión de clientes, ventas y seguimiento.','CRM'],['Experiencias digitales','Interfaces experimentales y 3D en la web.','WebGL']] as [string, string, string][],
}

// Clave PUBLICABLE de Supabase (diseñada para el navegador). La tabla solo permite INSERTAR mensajes; no se puede leer desde aquí.
export const SUPABASE = { url: 'https://ozosxmorpjcijyxtxake.supabase.co', key: 'sb_publishable_7M3g2FRsbRdGLSx9zjIfiQ_hwf8HWIe', table: 'groyper67_contact_messages' }
