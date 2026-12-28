let masterVolume = 1;

export const setMasterVolume = (value: number) => {
  masterVolume = value;
};

export const getMasterVolume = () => masterVolume;