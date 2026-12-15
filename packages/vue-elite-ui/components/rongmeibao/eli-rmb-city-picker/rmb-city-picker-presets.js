export const presets = {
  address: { levels: 3, title: '选择地址', searchable: true, allLevels: [] },
  freight: { levels: 3, title: '选择地区', searchable: true, allLevels: [2, 3] },
  mine: { levels: 4, title: '选择矿区', searchable: true, allLevels: [2, 3, 4], levelNames: ['省', '市', '区县', '矿区'] },
}
