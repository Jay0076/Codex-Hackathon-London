/**
 * Shared activity contract for Explore, recommendations, event details, and challenges.
 * Replace demo records with locally verified Thai content without changing the UI contract.
 *
 * @typedef {Object} Activity
 * @property {string} id
 * @property {string} title
 * @property {string} category
 * @property {string} description
 * @property {string} startsAt ISO date-time string
 * @property {string} city
 * @property {string} placeName
 * @property {{lat:number, lng:number}|null} coordinates
 * @property {'free'|'paid'|'pay-at-venue'} pricingMode
 * @property {number|null} priceTHB
 * @property {string} organizer
 * @property {string[]} languages
 * @property {'gentle'|'moderate'|'high'} intensity
 * @property {'indoor'|'outdoor'|'mixed'} setting
 * @property {'online'|'in-person'} format
 * @property {number} popularity
 * @property {string[]} interestTags
 * @property {boolean} [ageFriendly] A demo suitability hint for welcoming, gentle community activities; not a medical recommendation.
 * @property {boolean} isDemo
 */

export const activityCategories = ['All', 'Movement', 'Mindfulness', 'Food', 'Wellness'];
