/** FRONT-END · lib: liga o `htm` ao React, permitindo escrever HTML em template string (sem JSX). */
import htm from 'htm';
import {createElement} from 'react';
export const html = htm.bind(createElement);
