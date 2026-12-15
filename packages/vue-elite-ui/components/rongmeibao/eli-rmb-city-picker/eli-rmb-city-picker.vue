<script>
import EliCityPicker from '../../eli-city-picker/eli-city-picker.vue'
import { createBusinessComponent } from '../../shared/business.js'
import { presets } from './rmb-city-picker-presets.js'

export default createBusinessComponent({
  name: 'EliRmbCityPicker', key: 'rmbCityPicker', base: EliCityPicker, presets,
  extra: 'cityPickerProps',
  allowed: ['levels', 'searchable', 'allLevels', 'title', 'placeholder', 'disabled'],
  methods: ['open', 'cancel', 'reload'],
})
</script>
