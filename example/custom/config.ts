import { munieru } from '@munierujp/eslint-config'

export default munieru({
  ts: true,
  filesJs: ['example/custom/*.custom-js'],
  filesTs: ['example/custom/*.custom-ts']
})
