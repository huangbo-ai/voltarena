const fs = require('fs');
const path = require('path');

const artifacts = path.join(__dirname, '..', 'artifacts', 'contracts');
const outDir = path.join(__dirname, '..', 'abi');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir);

function copyABI(name) {
  const artifactPath = path.join(artifacts, name, name + '.json');
  const artifact = JSON.parse(fs.readFileSync(artifactPath, 'utf8'));
  fs.writeFileSync(path.join(outDir, name.replace('.sol', '') + '.json'), JSON.stringify(artifact.abi, null, 2));
  console.log('Exported ABI:', name);
}

copyABI('Escrow.sol');
copyABI('MerkleDistributor.sol');
copyABI('TestToken.sol');
