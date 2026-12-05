/**
 * CompanyFormationsService
 * AUTO-GENERATED — public merchant surface from filtered OpenAPI
 */

import type { LomiClient } from '../../client.js';
import { requestWithClient } from '../../http.js';
import type { paths, components } from '../schema.js';

type CompanyFormation = components['schemas']['CompanyFormationResponseDto'];
type CompanyFormationList = components['schemas']['CompanyFormationListResponseDto'];
type RequirementsQuery = paths['/company-formations/requirements']['get']['parameters'] extends { query: infer Q }
    ? Q
    : { country: string; legal_form: string };
type ListQuery = paths['/company-formations']['get']['parameters'] extends { query: infer Q }
    ? Q
    : { cursor?: string; limit?: number };

/**
 * Create a company through the public merchant API.
 * Identity document text is sent to the API and stored encrypted.
 * Responses contain document metadata only. This client never decrypts them.
 * Pass options.idempotencyKey on create, submit, and createCheckout.
 */
export class CompanyFormationsService {
    constructor(private readonly client: LomiClient) {}

    /**
     * Company formation requirements
     * @see OpenAPI `getCompanyFormationRequirements`
     */
    public async getRequirements(params: RequirementsQuery, options?: import("../../request-options.js").LomiRequestOptions): Promise<components['schemas']['CompanyFormationRequirementsDto']> {
        return requestWithClient<components['schemas']['CompanyFormationRequirementsDto']>(this.client, {
            method: 'GET',
            url: '/company-formations/requirements',
            query: params,
            ...options,
        });
    }

    /**
     * Create a company file
     * Requires options.idempotencyKey.
     * @see OpenAPI `createCompanyFormation`
     */
    public async create(body: NonNullable<paths['/company-formations']['post']['requestBody']>['content']['application/json'], options?: import("../../request-options.js").LomiRequestOptions): Promise<CompanyFormation> {
        return requestWithClient<CompanyFormation>(this.client, {
            method: 'POST',
            url: '/company-formations',
            body,
            ...options,
        });
    }

    /**
     * Update a company file draft
     * @see OpenAPI `updateCompanyFormation`
     */
    public async update(id: string, body: NonNullable<paths['/company-formations/{id}']['patch']['requestBody']>['content']['application/json'], options?: import("../../request-options.js").LomiRequestOptions): Promise<CompanyFormation> {
        return requestWithClient<CompanyFormation>(this.client, {
            method: 'PATCH',
            url: '/company-formations/{id}',
            path: { id: id },
            body,
            ...options,
        });
    }

    /**
     * Upload a company document
     * The API encrypts identity document text. The response is metadata only.
     * @see OpenAPI `uploadCompanyFormationDocument`
     */
    public async uploadDocument(id: string, body: NonNullable<paths['/company-formations/{id}/documents']['post']['requestBody']>['content']['application/json'], options?: import("../../request-options.js").LomiRequestOptions): Promise<CompanyFormation> {
        return requestWithClient<CompanyFormation>(this.client, {
            method: 'POST',
            url: '/company-formations/{id}/documents',
            path: { id: id },
            body,
            ...options,
        });
    }

    /**
     * Company file quote
     * @see OpenAPI `getCompanyFormationQuote`
     */
    public async getQuote(id: string, options?: import("../../request-options.js").LomiRequestOptions): Promise<components['schemas']['CompanyFormationQuoteDto']> {
        return requestWithClient<components['schemas']['CompanyFormationQuoteDto']>(this.client, {
            method: 'GET',
            url: '/company-formations/{id}/quote',
            path: { id: id },
            ...options,
        });
    }

    /**
     * Submit a company file
     * Requires options.idempotencyKey.
     * @see OpenAPI `submitCompanyFormation`
     */
    public async submit(id: string, body: NonNullable<paths['/company-formations/{id}/submit']['post']['requestBody']>['content']['application/json'], options?: import("../../request-options.js").LomiRequestOptions): Promise<CompanyFormation> {
        return requestWithClient<CompanyFormation>(this.client, {
            method: 'POST',
            url: '/company-formations/{id}/submit',
            path: { id: id },
            body,
            ...options,
        });
    }

    /**
     * Pay the company file
     * Requires options.idempotencyKey. Returns a lomi. checkout URL.
     * @see OpenAPI `createCompanyFormationCheckout`
     */
    public async createCheckout(id: string, body: NonNullable<paths['/company-formations/{id}/checkout']['post']['requestBody']>['content']['application/json'], options?: import("../../request-options.js").LomiRequestOptions): Promise<CompanyFormation> {
        return requestWithClient<CompanyFormation>(this.client, {
            method: 'POST',
            url: '/company-formations/{id}/checkout',
            path: { id: id },
            body,
            ...options,
        });
    }

    /**
     * Retrieve a company file
     * @see OpenAPI `getCompanyFormation`
     */
    public async get(id: string, options?: import("../../request-options.js").LomiRequestOptions): Promise<CompanyFormation> {
        return requestWithClient<CompanyFormation>(this.client, {
            method: 'GET',
            url: '/company-formations/{id}',
            path: { id: id },
            ...options,
        });
    }

    /**
     * List company files
     * Cursor pagination: pass next_cursor as cursor. limit is 1 to 100 and defaults to 20.
     * @see OpenAPI `listCompanyFormations`
     */
    public async list(params?: ListQuery, options?: import("../../request-options.js").LomiRequestOptions): Promise<CompanyFormationList> {
        return requestWithClient<CompanyFormationList>(this.client, {
            method: 'GET',
            url: '/company-formations',
            query: params,
            ...options,
        });
    }

    /**
     * Auto-paginate all pages from `list` using next_cursor.
     */
    public async *listAll(
        params?: ListQuery,
        options?: import("../../request-options.js").LomiRequestOptions,
    ): AsyncGenerator<CompanyFormation, void, undefined> {
        let cursor = (params as { cursor?: string } | undefined)?.cursor;
        while (true) {
            const response = await this.list(
                { ...params, cursor } as ListQuery,
                options,
            );
            const items = response.data ?? [];
            for (const item of items) {
                yield item;
            }
            if (!response.has_more || response.next_cursor == null || response.next_cursor === '') {
                break;
            }
            cursor = response.next_cursor;
        }
    }
}
