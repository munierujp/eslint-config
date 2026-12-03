import { munieru } from '@munierujp/eslint-config'

export default munieru({
  ts: true,
  filesJs: ['*.custom-js'],
  filesTs: ['*.custom-ts']
})
