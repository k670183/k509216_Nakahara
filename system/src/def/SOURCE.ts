export const SOURCE = {
  variables: [
    'location',
    'document',
    'window',
    'localStorage',
    'sessionStorage',
  ],
  location: [
    '^(window\\.|globalThis\\.)?(document\\.)?location(\\.hash|\\.search|\\.href|\\.host|\\.hostname|\\.port|\\.pathname|\\.protocol|\\.origin)?',
  ],
  document: [
    '^(window\\.|globalThis\\.)?document\\.(documentURI|baseURI|URL|URLUnencoded|cookie|referrer)',
    '^(window\\.|globalThis\\.)?document\\.getElementById',
  ],
  window: ['^(window\\.|globalThis\\.)name'],
  localStorage: ['^(window\\.|globalThis\\.)?localStorage\\.'],
  sessionStorage: ['^(window\\.|globalThis\\.)?sessionStorage\\.'],
};

SOURCE.document = [...SOURCE.location, ...SOURCE.document];
SOURCE.window = [
  ...SOURCE.document,
  ...SOURCE.localStorage,
  ...SOURCE.sessionStorage,
  ...SOURCE.window,
];
