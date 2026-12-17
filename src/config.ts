// ===== CONTENIDO EDITABLE =====
export const NAV: [string, string][] = [['identity','Identity'],['work','Work'],['lab','Lab'],['contact','Contact']]
export type Project = { title: string; note: string; url?: string }
export const CONFIG = {
  email: 'groypercozy@gmail.com',
  socials: [{ name: 'Instagram @merbiam', url: 'https://instagram.com/merbiam' }] as { name: string; url?: string }[],
  projects: [
    { title: 'Café 9', note: 'Descripción pendiente' },
    { title: 'Tortas Tec', note: 'Descripción pendiente' },
    { title: 'Menús digitales', note: 'menu.groyper67.com', url: 'https://menu.groyper67.com' },
    { title: 'Tarjetas NFC', note: 'nfc.groyper67.com', url: 'https://nfc.groyper67.com' },
    { title: 'Sistemas de gestión', note: 'Descripción pendiente' },
    { title: 'Desarrollo de CRM', note: 'crm.groyper67.com', url: 'https://crm.groyper67.com' },
    { title: 'Experiencias digitales experimentales', note: 'Este sitio' },
  ] as Project[],
  build: [['Sitios web','Diseño y desarrollo de sitios web.'],['Menús digitales','Menús digitales para negocios.'],['Tarjetas NFC','Tarjetas con tecnología NFC.'],['Sistemas de gestión','Software para operar y medir un negocio.'],['CRM','Gestión de clientes, ventas y seguimiento.'],['Experiencias digitales','Interfaces experimentales y 3D en la web.']] as [string, string][],
}
