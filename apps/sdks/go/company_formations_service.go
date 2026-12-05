// AUTO-GENERATED — public merchant allowlist
package lomi

import (
	"encoding/json"
	"net/url"
	"strings"
)

type CompanyFormationsService struct {
	client *Client
}

func decodeCompanyFormation(bodyResp []byte) (interface{}, error) {
	if len(bodyResp) == 0 {
		return nil, nil
	}
	var out interface{}
	if err := json.Unmarshal(bodyResp, &out); err != nil {
		return nil, err
	}
	return out, nil
}

func (s *CompanyFormationsService) GetRequirements(params map[string]string) (interface{}, error) {
	query := url.Values{}
	for key, value := range params {
		query.Set(key, value)
	}
	bodyResp, err := s.client.doRequest("GET", "/company-formations/requirements", query, nil)
	if err != nil {
		return nil, err
	}
	return decodeCompanyFormation(bodyResp)
}

func (s *CompanyFormationsService) Create(body interface{}, idempotencyKey string) (interface{}, error) {
	bodyResp, err := s.client.doRequestWithOptions("POST", "/company-formations", nil, body, requestOptions{idempotencyKey: idempotencyKey})
	if err != nil {
		return nil, err
	}
	return decodeCompanyFormation(bodyResp)
}

func (s *CompanyFormationsService) Update(id string, body interface{}) (interface{}, error) {
	path := strings.ReplaceAll("/company-formations/{id}", "{id}", id)
	bodyResp, err := s.client.doRequest("PATCH", path, nil, body)
	if err != nil {
		return nil, err
	}
	return decodeCompanyFormation(bodyResp)
}

func (s *CompanyFormationsService) UploadDocument(id string, body interface{}) (interface{}, error) {
	path := strings.ReplaceAll("/company-formations/{id}/documents", "{id}", id)
	bodyResp, err := s.client.doRequest("POST", path, nil, body)
	if err != nil {
		return nil, err
	}
	return decodeCompanyFormation(bodyResp)
}

func (s *CompanyFormationsService) GetQuote(id string) (interface{}, error) {
	path := strings.ReplaceAll("/company-formations/{id}/quote", "{id}", id)
	bodyResp, err := s.client.doRequest("GET", path, nil, nil)
	if err != nil {
		return nil, err
	}
	return decodeCompanyFormation(bodyResp)
}

func (s *CompanyFormationsService) Submit(id string, body interface{}, idempotencyKey string) (interface{}, error) {
	path := strings.ReplaceAll("/company-formations/{id}/submit", "{id}", id)
	bodyResp, err := s.client.doRequestWithOptions("POST", path, nil, body, requestOptions{idempotencyKey: idempotencyKey})
	if err != nil {
		return nil, err
	}
	return decodeCompanyFormation(bodyResp)
}

func (s *CompanyFormationsService) CreateCheckout(id string, body interface{}, idempotencyKey string) (interface{}, error) {
	path := strings.ReplaceAll("/company-formations/{id}/checkout", "{id}", id)
	bodyResp, err := s.client.doRequestWithOptions("POST", path, nil, body, requestOptions{idempotencyKey: idempotencyKey})
	if err != nil {
		return nil, err
	}
	return decodeCompanyFormation(bodyResp)
}

func (s *CompanyFormationsService) Get(id string) (interface{}, error) {
	path := strings.ReplaceAll("/company-formations/{id}", "{id}", id)
	bodyResp, err := s.client.doRequest("GET", path, nil, nil)
	if err != nil {
		return nil, err
	}
	return decodeCompanyFormation(bodyResp)
}

func (s *CompanyFormationsService) List(params map[string]string) (interface{}, error) {
	query := url.Values{}
	for key, value := range params {
		query.Set(key, value)
	}
	bodyResp, err := s.client.doRequest("GET", "/company-formations", query, nil)
	if err != nil {
		return nil, err
	}
	return decodeCompanyFormation(bodyResp)
}
