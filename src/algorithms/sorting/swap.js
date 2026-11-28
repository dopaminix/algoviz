export function swap(a, i, j) {
  const t = a[i];
  a[i] = a[j];
  a[j] = t;
}
