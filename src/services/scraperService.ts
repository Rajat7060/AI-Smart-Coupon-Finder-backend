export function detectInputType(input: string): 'url' | 'keyword' {
  return input.startsWith('http://') || input.startsWith('https://') ? 'url' : 'keyword';
}

export function extractStoreFromUrl(url: string): string {
  try {
    const parsedUrl = new URL(url);
    const hostname = parsedUrl.hostname;
    const withoutWww = hostname.replace('www.', '');
    const domainName = withoutWww.split('.')[0];
    
    if (!domainName) return 'Unknown Store';
    
    return domainName.charAt(0).toUpperCase() + domainName.slice(1);
  } catch (error) {
    return 'Unknown Store';
  }
}
