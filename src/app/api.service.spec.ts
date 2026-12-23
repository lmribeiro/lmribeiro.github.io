import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { ApiService } from './api.service';

describe('ApiService', () => {
  it('requests the HTTPS endpoint and returns its response', async () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    const http = TestBed.inject(HttpTestingController);
    const response = firstValueFrom(TestBed.inject(ApiService).get('example.test/items'));
    http.expectOne({ method: 'GET', url: 'https://example.test/items' }).flush([{ id: 1 }]);
    expect(await response).toEqual([{ id: 1 }]);
    http.verify();
  });
});
