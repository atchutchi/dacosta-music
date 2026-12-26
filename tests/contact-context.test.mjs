import test from 'node:test'
import assert from 'node:assert/strict'
import {getContactContext} from '../lib/contact-context.ts'

test('preserva o artista escolhido no pedido de booking',()=>{
 assert.deepEqual(getContactContext('?artist=caiiro'),{subject:'booking',artists:['Caiiro'],message:''})
 assert.equal(getContactContext('?artist=enoonapa').artists[0],'Enoo Napa')
 assert.equal(getContactContext('?artist=djeff').artists[0],'DJEFF')
 assert.equal(getContactContext('?artist=breyth').artists[0],'BREYTH')
 assert.equal(getContactContext('?artist=b2b').artists[0],'B2B')
})
test('ignora ligações de reserva descontinuadas',()=>{
 assert.equal(getContactContext('?artist=dacapo'),null)
 assert.equal(getContactContext('?artist=b3b'),null)
})
test('preserva o serviço escolhido sem aceitar texto arbitrário do URL',()=>{
 assert.match(getContactContext('?service=travel-logistics').message,/Travel & Logistics Management/)
 assert.equal(getContactContext('?service=unknown'),null)
 assert.equal(getContactContext('?artist=unknown'),null)
 assert.equal(getContactContext('?artist=constructor'),null)
 assert.equal(getContactContext('?service=__proto__'),null)
 assert.equal(getContactContext(''),null)
})
