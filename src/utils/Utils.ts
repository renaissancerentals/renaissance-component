import _ from "lodash";
import moment, {Moment} from "moment";
import {decodeEntity} from "html-entities";
import {Address} from "../floorplan/service/FloorplanService";
import {renaissance} from "../data/RenaissanceData";

export const MIN_VALUE = 0;
export const MAX_VALUE = 4000;
export const isEmpty = (object: any): boolean => {
    return !object || _.isEmpty(object);
}
export const formatPhoneNumber = (phone?: string): string => {
    if (!phone) return "";
    const match = phone.toString().match(/^(\d{3})(\d{3})(\d{4})$/);
    return match ? "(" + match[1] + ")-" + match[2] + "-" + match[3] : phone;
}
export const renaissanceAddress = (address: string, zipcode: string) => `${address}, ${renaissance.city},${renaissance.state} ${zipcode}`

// Flip this back to "google" to switch the whole site back to Google Maps in one place.
// The `as` cast (rather than a `: type` annotation) is required so TS doesn't narrow every
// `MAP_PROVIDER === "google"` comparison below to a false-positive "no overlap" error (TS2367).
export const MAP_PROVIDER = "mapquest" as ("mapquest" | "google");
const MAPQUEST_API_KEY = "XJAhBJM7Pw6VFsvnwQw3rO9yjdMfuAuV";
const cleanAddressForMap = (address?: string): string => address ? address.replace(/apt. /gi, "") : "";

export const addressToGoogleMapLink = (address?: string, zipcode?: string) =>
    MAP_PROVIDER === "google"
        ? "https://maps.google.com/?q=" + cleanAddressForMap(address) + "," + zipcode
        : "https://www.mapquest.com/search/" + encodeURIComponent(cleanAddressForMap(address) + "," + zipcode);

export const addressToGoogleMap = (address?: string, zipcode?: string) => {
    const location = encodeURIComponent(cleanAddressForMap(address) + "," + zipcode);
    return MAP_PROVIDER === "google"
        ? "https://www.google.com/maps?output=embed&q=" + cleanAddressForMap(address) + "," + zipcode
        : "https://www.mapquestapi.com/staticmap/v5/map?key=" + MAPQUEST_API_KEY + "&size=600,400@2x&zoom=17&center=" + location + "&locations=" + location + "|marker-sm-6699CC-336699";
};

export const floorplanAddressToGoogleMap = (address: Address) => {
    const location = encodeURIComponent(cleanAddressForMap(address.address) + ", " + address.city + ", " + address.state + " " + address.zipcode);
    return MAP_PROVIDER === "google"
        ? "https://www.google.com/maps?output=embed&q=" + cleanAddressForMap(address.address) + ", " + address.city + ", " + address.state + " " + address.zipcode
        : "https://www.mapquestapi.com/staticmap/v5/map?key=" + MAPQUEST_API_KEY + "&size=600,400@2x&zoom=17&center=" + location + "&locations=" + location + "|marker-sm-6699CC-336699";
};
export const enumToString = (value?: string): string => {

    return value && !isEmpty(value) ? value.replaceAll("_", " ").toLowerCase() : "";
};

export const capitalizeFirstLetter = (value: string): string => {
    if (value) {
        let lowerCased = value.toLowerCase();
        return lowerCased.charAt(0).toUpperCase() + lowerCased.slice(1);
    }
    return value;
}
export const toUSD = (num: number) => new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0
}).format(num);
/** "$75 - $100" for a range, "$75" for a single amount or when the maximum is empty or not above the minimum. */
export const toUSDRange = (min: number, max?: number | null) =>
    max && max > min ? toUSD(min) + " - " + toUSD(max) : toUSD(min);
export const toDate = (date: string) => new Date(date).toLocaleString('en-US');
export const youtubeUrlToEmbedUrl = (youtubeUrl: string) => "https://www.youtube.com/embed/" + youtubeUrl.split("/").pop()?.trim() + "?rel=0";


export const isGoogleDriveImage = (imageUrl: string) => imageUrl && true && imageUrl.includes("drive.google.com");
export const extractIdFrom = (imageUrl: string | null): string => {
    if (imageUrl) {
        const paramString = imageUrl.split('?')[1];
        const queryString = new URLSearchParams(paramString);
        const id = queryString.get("id");
        return id === null ? "" : id.trim();
    } else
        return "";
};

export interface MinMax {
    min: number;
    max: number;
}

export const minimumMaximum = (arr: any[] = [], field: string): MinMax => {
    if (!Array.isArray(arr) || arr.length === 0) {
        return { min: MIN_VALUE, max: MIN_VALUE };
    }

    let min = Infinity;
    let max = -Infinity;

    for (const item of arr) {
        // Only skip if active is explicitly false
        if (item?.active === false) continue;

        let val = item?.[field];

        // Convert to number if it's a string like "$1377"
        if (typeof val === "string") {
            val = Number(val.replace(/[^\d.-]/g, ""));
        }

        if (typeof val !== "number" || Number.isNaN(val)) {
            continue; // skip invalid or missing values
        }

        if (val < min) min = val;
        if (val > max) max = val;
    }

    if (min === Infinity || max === -Infinity) {
        return { min: MIN_VALUE, max: MIN_VALUE };
    }

    return { min, max };
};
export const rangeFrom = (arr: any[], field: string): string => {
    if (arr && arr.length > 0) {
        const minMax = minimumMaximum(arr, field);

        return (minMax.min === minMax.max) ? minMax.min.toString() : minMax.min + " - " + minMax.max;
    } else {
        return "-";
    }
}

export const dateToMoment = (date: string): Moment => moment(date, "YYYY-MM-DD");

export const momentToDate = (date: Moment): string => date.format("YYYY-MM-DD");

export const decode = (content: string) => {
    return decodeEntity(content);
};

export const formatDate = (date: string): string => {
    return moment(date, "YYYY-MM-DD").format('MMM DD, YYYY');
};

export const isZipcodeValid = (zipcode?: string): boolean => {
    if (!zipcode)
        return true;
    const zipcodePattern = /^\d{5}$/;
    return zipcodePattern.test(zipcode);
};

export const availabilityDate = (moveInDate: string): string => {
    const date = dateToMoment(moveInDate);
    const today = moment();
    const todayOrBefore = date.isSame(today, 'day') || date.isBefore(today, 'day');
    if (todayOrBefore)
        return formatDate(momentToDate(today));

    return formatDate(moveInDate)
}

export const toNumber = (v: unknown): number | null => {
    if (v == null) return null;
    if (typeof v === "number") return Number.isFinite(v) ? v : null;
    if (typeof v === "string") {
        // remove currency symbols, commas, whitespace
        const cleaned = v.replace(/[^\d.-]/g, "");
        if (cleaned === "") return null;
        const n = Number(cleaned);
        return Number.isFinite(n) ? n : null;
    }
    return null;
};
