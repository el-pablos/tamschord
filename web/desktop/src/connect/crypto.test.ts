import { describe, expect, it } from 'vitest';
import { agree, Channel, generateKeyPair, pairingCode, pairingKey, sessionKeys, transcript } from './crypto';

/**
 * The same vector as the phone's ConnectCryptoTest. A difference between the
 * two is a phone and a PC that can never pair: change both or neither.
 */
const hex = (s: string) => Buffer.from(s, 'hex');

describe('Connect crypto', () => {
  it('matches the phone', () => {
    const client = generateKeyPair(hex('11'.repeat(32)));
    const server = generateKeyPair(hex('22'.repeat(32)));
    const clientNonce = hex('000102030405060708090a0b0c0d0e0f');
    const serverNonce = hex('101112131415161718191a1b1c1d1e1f');
    expect(client.pub.toString('hex')).toBe(
      '040217e617f0b6443928278f96999e69a23a4f2c152bdf6d6cdf66e5b80282d4ed194a7debcb97712d2dda3ca85aa8765a56f45fc758599652f2897c65306e5794',
    );
    const shared = agree(client.ecdh, server.pub);
    expect(shared.equals(agree(server.ecdh, client.pub))).toBe(true);
    expect(shared.toString('hex')).toBe('ccfc261f58193c98ca4ad4a53bbac6f0ee29bc4d48438090446908622ca79af6');

    const script = transcript('pc-1', 'phone-1', clientNonce, serverNonce, client.pub, server.pub);
    expect(script.toString('hex')).toBe('3f64d8dc3c1948510d58999cc7fb0c70012aca40068608aa7c11c1e11f7b2559');
    expect(pairingCode(shared, script)).toBe('210836');

    const key = pairingKey(shared, script);
    expect(key.toString('hex')).toBe('beefa4a55d344f7304e9f19a389ce5b225c054b1c718bf7c478bdb0a25b21b33');
    const [c2s, s2c] = sessionKeys(key, clientNonce, serverNonce);
    expect(c2s.toString('hex')).toBe('2a5f0a2db8b82d99a16f59054c160afda48d827a05cd3a00fa193de5e430a736');
    expect(s2c.toString('hex')).toBe('26df269c6d69bf0dfe22aee8ec7fc29a25b14800acc40284ecb2d9d440d4c9aa');

    const frame = new Channel(c2s, s2c).seal(Buffer.from('{"t":"ready"}'));
    expect(frame.toString('hex')).toBe('0000000000000001e9546bbbb5b5aeba42300b4b5cda1f1a3f11484bdcc9c65911bbbc3383');
    const phone = new Channel(s2c, c2s);
    expect(phone.open(frame)?.toString()).toBe('{"t":"ready"}');
    expect(phone.open(frame)).toBeNull();
  });
});
