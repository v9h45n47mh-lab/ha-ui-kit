import {test} from 'node:test';
import assert from 'node:assert/strict';
import {icon,iconButton,weekCalendar} from '../dist/family-ui.js';

test('meal participation icons and accessible toggle states are shared and optional',()=>{
  assert.match(icon('meal'),/data-icon="meal"/);
  assert.match(icon('meal-off'),/data-icon="meal-off"/);
  assert.notEqual(icon('meal'),icon('meal-off'));
  assert.match(iconButton({icon:'meal-off',label:'Ich esse nicht mit',action:'decline',pressed:false}),/aria-pressed="false"/);
  assert.match(iconButton({icon:'meal',label:'Ich esse wieder mit',action:'join',pressed:true,disabled:true}),/aria-pressed="true" disabled/);
  assert.doesNotMatch(iconButton({icon:'edit',label:'Bearbeiten',action:'edit'}),/aria-pressed/);
});

test('calendar preserves ten dates across a year boundary and metadata for unplanned days',()=>{
  const html=weekCalendar({id:'meals',start:'2026-12-31',count:10,entries:[{date:'2027-01-01',description:'Manuel & Paul',detail:'<untrusted>',actions:''}]});
  assert.equal((html.match(/data-ui-calendar-day=/g)||[]).length,10);
  assert.match(html,/data-ui-calendar-day="2027-01-09"/);
  assert.match(html,/Manuel &amp; Paul/);assert.match(html,/&lt;untrusted&gt;/);
  const row=html.match(/<article[^>]*data-ui-calendar-day="2027-01-01"[\s\S]*?<\/article>/)[0];
  assert.match(row,/calendar-row empty/);assert.doesNotMatch(row,/<button/);
  assert.equal((weekCalendar({id:'default',start:'2026-12-31'}).match(/data-ui-calendar-day=/g)||[]).length,7);
});

test('read-only calendars remove every write action but preserve safe recipe links',()=>{
  const html=weekCalendar({id:'archive',start:'2026-12-31',readOnly:true,entries:[{date:'2026-12-31',title:'Suppe',description:'Alle essen mit',actions:'<button>Schreiben</button>',link:'https://example.org/rezept'}]});
  assert.doesNotMatch(html,/<button|data-control-action/);
  assert.match(html,/href="https:\/\/example.org\/rezept"/);
});
