import profile from '@profile';

export const SITE_NAME = profile.name;

const [brandFirst, ...brandRest] = profile.name.split(' ');
export const BRAND = { first: brandFirst, rest: brandRest.join(' ') };

export { profile };
