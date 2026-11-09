/** FRONT-END · lib: formatação de valores (moeda brasileira). */
export const brl = n => Number(n).toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'});
