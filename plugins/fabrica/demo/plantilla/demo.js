Demo({
  nombre: '__NOMBRE__', lema: 'Qué hace, en cuatro palabras', simbolo: '', moneda: 'Bs', estructura: '__ESTRUCTURA__',
  portada: { titulo: 'Así funciona __NOMBRE__', texto: 'Una promesa concreta para este cliente, en una línea.' },
  cierre: null, // { boton: 'Hablemos', url: 'https://wa.me/591...' } solo si dieron el número
  menu: [{ ruta: 'hoy', texto: 'Hoy', icono: 'sun' }, { ruta: 'pedidos', texto: 'Pedidos', icono: 'clipboard-list', cuenta: (d) => d.pedidos.filter((p) => !p.listo).length }],

  datos: (h) => ({ pedidos: [
    { id: 1, cliente: 'Rosa Paz', detalle: 'Primer ejemplo', total: 350, entrega: h.dia(0), listo: false },
    { id: 2, cliente: 'Luis Arce', detalle: 'Segundo ejemplo', total: 1280, entrega: h.dia(1), listo: false },
  ] }),

  pantallas: {
    hoy: (d) => ({ titulo: 'Hoy', cuerpo: html`<div class="caja cifra"><small>Por cobrar</small><strong>${h.plata(h.suma(d.pedidos.filter((p) => !p.listo), (p) => p.total))}</strong></div>` }),
    pedidos: (d) => ({ titulo: 'Pedidos', acciones: html`<button class="boton principal" data-abre="nuevo">Nuevo pedido</button>`, cuerpo: html`<ul class="caja lista">${d.pedidos.map((p) => html`
      <li data-k="${p.id}"><div class="crece"><strong>${p.cliente}</strong><small>${p.detalle}, ${h.cuando(p.entrega)}</small></div><span class="plata">${h.plata(p.total)}</span>
      ${p.listo ? h.insignia('Entregado', 'bien') : html`<button class="boton" data-haz="entregar" data-id="${p.id}" aria-label="Entregar ${p.cliente}">Entregar</button>`}</li>`)}</ul>` }),
  },

  ventanas: {
    nuevo: () => ({ titulo: 'Nuevo pedido', cuerpo: html`<form data-haz="crear"><div class="campos"><label class="campo">Cliente<input name="cliente" autofocus></label><label class="campo">Total<input name="total" type="number" inputmode="decimal"></label></div><div class="pie"><button class="boton principal">Guardar pedido</button></div></form>` }),
  },

  acciones: {
    crear(d, { form }) { if (!form.cliente || !(form.total > 0)) throw new Error('Falta el cliente o el total'); d.pedidos.unshift({ id: h.nuevoId(d.pedidos), cliente: form.cliente, detalle: 'Recién creado', total: Number(form.total), entrega: h.dia(0), listo: false }); h.cerrar(); return `Pedido de ${form.cliente} guardado`; },
    entregar(d, { id }) { const p = d.pedidos.find((x) => x.id == id); p.listo = true; return `Entregado a ${p.cliente}`; },
  },
});
