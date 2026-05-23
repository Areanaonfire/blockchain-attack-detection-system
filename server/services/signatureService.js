const { ec: EC } = require('elliptic');
const crypto = require('crypto');

const ec = new EC('secp256k1');

const generateKeyPair = () => {
  const key = ec.genKeyPair();

  return {
    publicKey: key.getPublic('hex'),
    privateKey: key.getPrivate('hex')
  };
};

const signData = (privateKey, data) => {
  const key = ec.keyFromPrivate(privateKey, 'hex');
  const hash = crypto.createHash('sha256').update(data).digest('hex');
  const signature = key.sign(hash);

  return signature.toDER('hex');
};

const verifySignature = (publicKey, data, signature) => {
  const key = ec.keyFromPublic(publicKey, 'hex');
  const hash = crypto.createHash('sha256').update(data).digest('hex');

  return key.verify(hash, signature);
};

module.exports = {
  generateKeyPair,
  signData,
  verifySignature
};