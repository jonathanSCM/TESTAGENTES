import type { MetadataRoute } from 'next';
import { MARCA } from '@/marca';
/** Permite "Agregar a la pantalla de inicio" en el celular y abrirlo como una app. */
export default function manifest(): MetadataRoute.Manifest { return { name: MARCA.nombre, short_name: MARCA.nombre, description: MARCA.descripcion, start_url: '/', display: 'standalone', lang: 'es', icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' }] }; }
