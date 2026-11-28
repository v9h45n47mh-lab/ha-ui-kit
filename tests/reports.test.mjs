import {test} from 'node:test';
import assert from 'node:assert/strict';
import {comparisonTable,datePickerNavigation,field} from '../dist/family-ui.js';

test('date navigation keeps an accessible hidden label and the shared arrows',()=>{
  const html=datePickerNavigation({id:'report-date',value:'2026-11-28',disabled:true});
  assert.match(html,/<span class="visually-hidden">Berichtstag<\/span>/);
  assert.match(html,/for="report-date"/);
  assert.match(html,/aria-label="Vorheriger Tag"/);
  assert.match(html,/aria-label="Nächster Tag"/);
  assert.equal((html.match(/ disabled/g)||[]).length,3);
  assert.doesNotMatch(field({id:'default',label:'Visible'}),/visually-hidden/);
});

test('comparison table escapes text, aligns fields and marks changed new values',()=>{
  const html=comparisonTable({rows:[{label:'Raum',before:'123',after:'456'},{label:'Aufgabe',before:'<img src=x>\nZweite Zeile',after:'<img src=x>\nZweite Zeile'}]});
  assert.match(html,/<th role="rowheader" scope="row">Raum<\/th>/);
  assert.match(html,/class="is-changed"/);
  assert.match(html,/<strong>456<\/strong>/);
  assert.match(html,/&lt;img src=x&gt;<br>Zweite Zeile/);
  assert.doesNotMatch(html,/<img/);
  assert.equal((html.match(/<strong>/g)||[]).length,1);
});
